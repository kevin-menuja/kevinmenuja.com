import {createHash,createHmac,randomUUID} from "node:crypto";
import {isIP} from "node:net";
import {limits} from "./controls.ts";
type Env=Record<string,string|undefined>;
const networkLimit=120;
const buckets=new Map<string,number>();
let window=-1;
export function localAdmission(visitor:string,network:string,now=Date.now()){
 const minute=Math.floor(now/60000);
 if(minute!==window){buckets.clear();window=minute;}
 const v="v:"+visitor,n="n:"+network;
 const vc=buckets.get(v)||0,nc=buckets.get(n)||0;
 if(vc>=limits.requestsPerMinute||nc>=networkLimit||buckets.size>=10000)return false;
 buckets.set(v,vc+1);buckets.set(n,nc+1);return true;
}
export const admissionScript="local v=tonumber(redis.call('GET',KEYS[1]) or '0'); local n=tonumber(redis.call('GET',KEYS[2]) or '0'); if v>=tonumber(ARGV[1]) or n>=tonumber(ARGV[2]) then return 0 end; redis.call('INCR',KEYS[1]); redis.call('INCR',KEYS[2]); if v==0 then redis.call('EXPIRE',KEYS[1],120) end; if n==0 then redis.call('EXPIRE',KEYS[2],120) end; return 1";
export const admissionFailures=["platform_ip_missing","platform_ip_invalid","redis_url_missing","redis_token_missing","admission_secret_missing","admission_secret_short","redis_url_invalid","redis_token_invalid","redis_auth","redis_http_rate_limit","redis_http_error","redis_response_invalid","redis_result_invalid","redis_timeout","redis_transport"] as const;
export type AdmissionFailure=typeof admissionFailures[number];
type SharedConfig={url:string;token:string;secret:string};
function sharedConfig(env:Env):{config:SharedConfig}|{failure:AdmissionFailure}{
 const url=env.PORTFOLIO_REDIS_URL,token=env.PORTFOLIO_REDIS_TOKEN,secret=env.PORTFOLIO_ADMISSION_SECRET;
 if(!url)return {failure:"redis_url_missing"};
 if(!token)return {failure:"redis_token_missing"};
 if(!secret)return {failure:"admission_secret_missing"};
 if(secret.length<32)return {failure:"admission_secret_short"};
 // Keep the existing HTTPS/host/root-only boundary; reject invisible or malformed input.
 if(url!==url.trim()||/[\s\u0000-\u001f\u007f]/.test(url))return {failure:"redis_url_invalid"};
 try{const u=new URL(url);if(u.protocol!=="https:"||!u.hostname.endsWith(".upstash.io")||u.username||u.password||u.pathname!=="/"||u.search||u.hash||u.port)return {failure:"redis_url_invalid"};}catch{return {failure:"redis_url_invalid"};}
 if(!/^[!-~]+$/.test(token))return {failure:"redis_token_invalid"};
 return {config:{url,token,secret}};
}
export function visitorIdentity(request:Request,env:Env){
 const value=request.headers.get("cookie")?.match(/(?:^|;\s*)km-assistant-visitor=([0-9a-f-]{36})(?:;|$)/i)?.[1];
 const id=value&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)?value:randomUUID();
 const secure=request.headers.get("origin")?.startsWith("https://")===true;
 const cookie="km-assistant-visitor="+id+"; Path=/api/assistant; HttpOnly; SameSite=Strict; Max-Age=86400"+(secure?"; Secure":"");
 // Only trust Vercel's platform-supplied address when actually hosted there. Do not trust generic forwarded headers.
 const address=env.VERCEL==="1"?request.headers.get("x-vercel-forwarded-for")?.trim()||"":"loopback";
 if(env.VERCEL==="1"&&!isIP(address))return null;
 const network=address||"loopback";
 return {id,network,cookie};
}
type AdmissionResult={status:200|429;cookie:string}|{status:503;cookie:string;failure:AdmissionFailure};
export async function admitVisitor(request:Request,env:Env,fetcher=fetch,now=Date.now()):Promise<AdmissionResult>{
 const identity=visitorIdentity(request,env);
 if(!identity)return {status:503,cookie:"",failure:request.headers.get("x-vercel-forwarded-for")?.trim()?"platform_ip_invalid":"platform_ip_missing"};
 const checked=sharedConfig(env);
 const unavailable=(failure:AdmissionFailure):AdmissionResult=>({status:503,cookie:identity.cookie,failure});
 if("failure" in checked&&env.VERCEL==="1")return unavailable(checked.failure);
 const config="config" in checked?checked.config:null;
 const hash=(s:string)=>config?createHmac("sha256",config.secret).update(s).digest("hex"):createHash("sha256").update(s).digest("hex");
 const network=hash(identity.network),visitor=hash(identity.network+":"+identity.id);
 if(!config)return {status:localAdmission(visitor,network,now)?200:429,cookie:identity.cookie};
 const minute=Math.floor(now/60000),prefix="{kevin-portfolio-admission}:"+minute+":";
 const signal=AbortSignal.timeout(2500);
 try{
  const r=await fetcher(config.url,{method:"POST",headers:{Authorization:"Bearer "+config.token,"Content-Type":"application/json"},body:JSON.stringify(["EVAL",admissionScript,2,prefix+"v:"+visitor,prefix+"n:"+network,String(limits.requestsPerMinute),String(networkLimit)]),signal,cache:"no-store",redirect:"error"});
  if(!r.ok){
   // Never read or emit error bodies, raw exceptions, headers, keys or configuration.
   if(r.body)void r.body.cancel().catch(()=>{});
   return unavailable(r.status===401||r.status===403?"redis_auth":r.status===429?"redis_http_rate_limit":"redis_http_error");
  }
  let data:unknown;
  try{data=await r.json();}catch{return unavailable(signal.aborted?"redis_timeout":"redis_response_invalid");}
  if(!data||typeof data!=="object"||!("result" in data)||"error" in data)return unavailable("redis_result_invalid");
  if(data.result!==1&&data.result!==0)return unavailable("redis_result_invalid");
  return {status:data.result===1?200:429,cookie:identity.cookie};
 }catch{return unavailable(signal.aborted?"redis_timeout":"redis_transport");}
}
