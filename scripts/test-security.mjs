import test from "node:test";
import assert from "node:assert/strict";
import {readBoundedJson} from "../app/security/request-body.ts";
import {requestContext} from "../app/security/telemetry.ts";
import {validOrigin} from "../app/assistant/controls.ts";
const req=(body,headers={})=>new Request("http://localhost/api/assistant",{method:"POST",body,headers,...(body instanceof ReadableStream?{duplex:"half"}:{})});
test("bounded JSON reads valid UTF-8 and rejects malformed JSON",async()=>{
 assert.deepEqual(await readBoundedJson(req('{"question":"hello","ai":false}')),{ok:true,data:{question:"hello",ai:false}});
 assert.equal((await readBoundedJson(req("{"))).status,400);
 assert.equal((await readBoundedJson(req(new Uint8Array([255])))).status,400);
});
test("declared and streaming byte limits, invalid length and encodings",async()=>{
 assert.equal((await readBoundedJson(req("x",{"content-length":"4097"}))).status,413);
 assert.equal((await readBoundedJson(req("x",{"content-length":"1e2"}))).status,400);
 assert.equal((await readBoundedJson(req("x",{"content-encoding":"gzip"}))).status,415);
 const stream=new ReadableStream({start(c){c.enqueue(new Uint8Array(4097));c.close();}});
 assert.equal((await readBoundedJson(req(stream))).status,413);
});
test("slow request times out and cancels stream",async()=>{
 let cancelled=false;
 const s=new ReadableStream({cancel(){cancelled=true;}});
 assert.equal((await readBoundedJson(req(s),4096,25)).status,408);
 assert(cancelled);
});
test("aborted request is rejected",async()=>{
 const c=new AbortController();c.abort();
 const r=new Request("http://localhost",{method:"POST",body:"{}",signal:c.signal});
 assert.equal((await readBoundedJson(r)).status,408);
});
test("telemetry fixed schema, one record, disabled locally, sink failure safe",()=>{
 const lines=[];const c=requestContext({PORTFOLIO_LOG_REQUESTS:"1"},x=>lines.push(x));
 c.finish(429,"rate_limit");c.finish(200,"success","local");
 assert.equal(lines.length,1);const log=JSON.parse(lines[0]);assert.deepEqual(Object.keys(log).sort(),["event","requestId","status","outcome","mode","durationMs"].sort());assert.equal(log.requestId,c.id);assert.equal(log.status,429);
 requestContext({},x=>lines.push(x)).finish(200,"success");assert.equal(lines.length,1);
 assert.doesNotThrow(()=>requestContext({VERCEL:"1"},()=>{throw Error("offline")}).finish(503,"admission_unavailable"));
});
test("hosted mode rejects loopback origin even if Host matches",()=>{
 assert(!validOrigin("http://localhost:3000","localhost:3000",null,{VERCEL:"1"}));
 assert(validOrigin("https://kevinmenuja.com","kevinmenuja.com","same-origin",{VERCEL:"1",VERCEL_PROJECT_PRODUCTION_URL:"kevinmenuja.com"}));
});

test("admission telemetry permits only fixed failure categories and never echoes arbitrary values",()=>{
 const logs=[];const emit=(status,outcome,reason)=>requestContext({VERCEL:"1"},s=>logs.push(JSON.parse(s))).finish(status,outcome,"none",reason);
 emit(503,"admission_unavailable","redis_auth");
 emit(503,"admission_unavailable","synthetic private value");
 emit(200,"success","redis_auth");
 assert.equal(logs[0].admissionFailure,"redis_auth");
 assert.equal(logs[1].admissionFailure,undefined);
 assert.equal(logs[2].admissionFailure,undefined);
 assert(!JSON.stringify(logs).includes("synthetic private value"));
});
