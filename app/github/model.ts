import approved from "./approved.json" with {type:"json"};
export const owner="kevin-menuja";
export const approvedNames:readonly string[]=approved;
export type RepoMetadata={name:string;language:string|null;pushedAt:string;stars:number;forks:number;archived:boolean;release:{tag:string;publishedAt:string}|null};
export type Snapshot={version:1;checkedAt:string;repositories:RepoMetadata[]};
const isDate=(v:unknown):v is string=>typeof v==="string"&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(v)&&Number.isFinite(Date.parse(v));
const count=(v:unknown):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=0;
const language=(v:unknown):v is string|null=>v===null||typeof v==="string"&&/^[A-Za-z0-9+#. -]{1,40}$/.test(v);
const tag=(v:unknown):v is string=>typeof v==="string"&&/^[A-Za-z0-9._+-]{1,80}$/.test(v);
const object=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
const keys=(o:Record<string,unknown>,expected:string[])=>Object.keys(o).length===expected.length&&expected.every(k=>Object.hasOwn(o,k));
export function publicRecord(raw:unknown):Omit<RepoMetadata,"release">|null{
 if(!object(raw)||typeof raw.name!=="string"||!approvedNames.includes(raw.name)||raw.private!==false||raw.visibility!=="public"||raw.disabled!==false||!object(raw.owner)||raw.owner.login!==owner||raw.full_name!==owner+"/"+raw.name||!count(raw.size)||raw.size===0)return null;
 if(!language(raw.language)||!isDate(raw.pushed_at)||!count(raw.stargazers_count)||!count(raw.forks_count)||typeof raw.archived!=="boolean")throw Error("Invalid public repository metadata");
 return {name:raw.name,language:raw.language,pushedAt:raw.pushed_at,stars:raw.stargazers_count,forks:raw.forks_count,archived:raw.archived};
}
export function releaseRecord(raw:unknown):RepoMetadata["release"]{
 if(!object(raw)||raw.draft!==false||raw.prerelease!==false||!tag(raw.tag_name)||!isDate(raw.published_at))return null;
 return {tag:raw.tag_name,publishedAt:raw.published_at};
}
export function validateSnapshot(raw:unknown):Snapshot{
 if(!object(raw)||!keys(raw,["version","checkedAt","repositories"])||raw.version!==1||!isDate(raw.checkedAt)||!Array.isArray(raw.repositories)||raw.repositories.length>approvedNames.length)throw Error("Invalid snapshot");
 const seen=new Set<string>();
 for(const r of raw.repositories){
  if(!object(r)||!keys(r,["name","language","pushedAt","stars","forks","archived","release"])||typeof r.name!=="string"||!approvedNames.includes(r.name)||seen.has(r.name)||!language(r.language)||!isDate(r.pushedAt)||!count(r.stars)||!count(r.forks)||typeof r.archived!=="boolean")throw Error("Invalid snapshot record");
  if(r.release!==null&&(!object(r.release)||!keys(r.release,["tag","publishedAt"])||!tag(r.release.tag)||!isDate(r.release.publishedAt)))throw Error("Invalid release");
  seen.add(r.name);
 }
 return raw as Snapshot;
}
export function dateLabel(date:string){return date.slice(0,10);}
