import test from "node:test";
import assert from "node:assert/strict";
import {mkdtemp,readFile,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {publicRecord,releaseRecord,validateSnapshot,approvedNames} from "../app/github/model.ts";
import {sync,writeSnapshot} from "./sync-github.mjs";
const now=new Date("2026-11-29T00:00:00Z");
const record=(name="printxpress",extra={})=>({name,full_name:"kevin-menuja/"+name,owner:{login:"kevin-menuja"},private:false,visibility:"public",disabled:false,size:1,language:"Java",pushed_at:"2026-11-17T01:00:00Z",stargazers_count:0,forks_count:0,archived:false,...extra});
const release={draft:false,prerelease:false,tag_name:"v1.2.0",published_at:"2026-11-20T01:00:00Z",body:"not stored"};
const json=(data,status=200)=>Response.json(data,{status});
test("public allowlist excludes private, internal, unknown, disabled, empty and foreign records",()=>{
 for(const r of [record("printxpress",{private:true}),record("printxpress",{visibility:"internal"}),record("printxpress",{size:0}),record("printxpress",{disabled:true}),record("unknown"),record("startek-nexus"),record("printxpress",{owner:{login:"other"}}),record("printxpress",{full_name:"other/printxpress"})])assert.equal(publicRecord(r),null);
 assert(!approvedNames.includes("startek-nexus"));
});
test("projection drops arbitrary sensitive or untrusted fields",()=>{
 const r=publicRecord(record("printxpress",{description:"unreviewed",clone_url:"https://example.test",email:"example@example.test",permissions:{admin:true}}));
 assert.deepEqual(Object.keys(r).sort(),["archived","forks","language","name","pushedAt","stars"].sort());
});
test("malformed approved records fail validation",()=>{for(const extra of [{stargazers_count:-1},{pushed_at:"invalid"},{language:"<script>"},{forks_count:1.5}])assert.throws(()=>publicRecord(record("printxpress",extra)));});
test("release projection accepts stable tags only and drops release body",()=>{
 assert.deepEqual(releaseRecord(release),{tag:"v1.2.0",publishedAt:release.published_at});
 for(const r of [null,{...release,draft:true},{...release,prerelease:true},{...release,tag_name:"<script>"}])assert.equal(releaseRecord(r),null);
});
test("anonymous fetch uses fixed endpoints; unknown and private records never queried",async()=>{
 const calls=[];
 const s=await sync(async(url,opts)=>{calls.push(url);assert.equal(opts.headers.Authorization,undefined);assert.equal(opts.redirect,"error");return calls.length===1?json([record(),record("unknown"),record("serviceops-group-project",{private:true})]):json(release);},now);
 assert.deepEqual(calls,["https://api.github.com/users/kevin-menuja/repos?type=owner&per_page=100&page=1","https://api.github.com/repos/kevin-menuja/printxpress/releases/latest"]);
 assert.equal(s.repositories.length,1);assert.equal(s.repositories[0].release.tag,"v1.2.0");
});
test("missing release is not fabricated; archived remains explicit",async()=>{let i=0;const s=await sync(async()=>++i===1?json([record("printxpress",{archived:true})]):json({},404),now);assert.equal(s.repositories[0].release,null);assert(s.repositories[0].archived);});
test("pagination discovers approved repositories after first page",async()=>{let i=0;const s=await sync(async()=>{i++;return i===1?json(Array.from({length:100},(_,n)=>record("unknown-"+n))):i===2?json([record()]):json({},404);},now);assert.equal(s.repositories.length,1);assert.equal(i,3);});
test("pagination overflow and duplicate names fail closed",async()=>{await assert.rejects(sync(async()=>json(Array.from({length:100},()=>record("unknown"))),now),/pagination/);await assert.rejects(sync(async()=>json([record(),record()]),now),/Duplicate/);});
test("rate limit, server failure or invalid response reject without partial snapshot",async()=>{for(const status of [403,429,500])await assert.rejects(sync(async()=>json({},status),now),/sync failed/);await assert.rejects(sync(async()=>json({}),now),/Invalid public inventory/);let i=0;await assert.rejects(sync(async()=>++i===1?json([record()]):json({},429),now),/sync failed/);});
test("snapshot validation rejects injected fields, unknown records, duplicates and malformed releases",async()=>{
 const s=await sync(async(url)=>url.includes("/users/")?json([record()]):json(release),now);
 for(const candidate of [{...s,token:"secret"},{...s,repositories:[{...s.repositories[0],name:"unknown"}]},{...s,repositories:[{...s.repositories[0],email:"x"}]},{...s,repositories:[s.repositories[0],s.repositories[0]]},{...s,repositories:[{...s.repositories[0],release:{...s.repositories[0].release,body:"unapproved"}}]}])assert.throws(()=>validateSnapshot(candidate));
});
test("validated atomic file update preserves old cache when invalid",async()=>{
 const dir=await mkdtemp(join(tmpdir(),"github-cache-"));
 try{const path=join(dir,"snapshot.json");const s=await sync(async(url)=>url.includes("/users/")?json([record()]):json(release),now);
 await writeSnapshot(path,s);const before=await readFile(path,"utf8");await assert.rejects(writeSnapshot(path,{...s,version:2}));assert.equal(await readFile(path,"utf8"),before);
 const removed=await sync(async()=>json([]),now);await writeSnapshot(path,removed);assert.equal(JSON.parse(await readFile(path,"utf8")).repositories.length,0);
 }finally{await rm(dir,{recursive:true,force:true});}
});
