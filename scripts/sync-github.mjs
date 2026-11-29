import {readFile,writeFile,rename,mkdir} from "node:fs/promises";
import {dirname,resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {owner,publicRecord,releaseRecord,validateSnapshot} from "../app/github/model.ts";
// Anonymous public REST requests only. Never read tokens, raw commits, profiles or private endpoints.
export async function sync(fetcher=fetch,now=new Date()){
 const request=async(path,allow404=false)=>{
  const r=await fetcher("https://api.github.com"+path,{headers:{"Accept":"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28","User-Agent":"kevin-portfolio-public-sync"},signal:AbortSignal.timeout(12000),redirect:"error",cache:"no-store"});
  if(r.status===404&&allow404)return null;
  if(!r.ok)throw Error("Public GitHub sync failed (HTTP "+r.status+"); cached snapshot untouched.");
  return r.json();
 };
 const records=[];
 for(let page=1;page<=5;page++){
  const list=await request("/users/"+owner+"/repos?type=owner&per_page=100&page="+page);
  if(!Array.isArray(list)||list.length>100)throw Error("Invalid public inventory");
  records.push(...list.map(publicRecord).filter(Boolean));
  if(list.length<100)break;
  if(page===5)throw Error("Inventory exceeds pagination budget");
 }
 const unique=new Set(records.map(r=>r.name));
 if(unique.size!==records.length)throw Error("Duplicate repository results");
 const repositories=[];
 for(const record of records.sort((a,b)=>a.name.localeCompare(b.name))){
  const release=releaseRecord(await request("/repos/"+owner+"/"+encodeURIComponent(record.name)+"/releases/latest",true));
  repositories.push({...record,release});
 }
 return validateSnapshot({version:1,checkedAt:now.toISOString(),repositories});
}
export async function writeSnapshot(path,snapshot){
 const result=validateSnapshot(snapshot);
 await mkdir(dirname(path),{recursive:true});
 const temp=path+".tmp-"+process.pid;
 await writeFile(temp,JSON.stringify(result,null,2)+"\n",{flag:"wx"});
 await rename(temp,path);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const output=resolve(process.argv[2]||"app/github/snapshot.json");
 if(process.env.GITHUB_SYNC_CHECK==="1"){validateSnapshot(JSON.parse(await readFile(output,"utf8")));console.log("Validated approved public snapshot");}
 else{const snapshot=await sync();await writeSnapshot(output,snapshot);console.log("Refreshed "+snapshot.repositories.length+" approved public repositories; checked "+snapshot.checkedAt);}
}
