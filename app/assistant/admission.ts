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
function sharedConfig(env:Env){
 const url=env.PORTFOLIO_REDIS_URL,token=env.PORTFOLIO_REDIS_TOKEN,secret=env.PORTFOLIO_ADMISSION_SECRET;
 if(!url||!token||!secret||secret.length<32)return null;
 try{const u=new URL(url);if(u.protocol!=="https:"||!u.hostname.endsWith(".upstash.io")||u.username||u.password||u.pathname!=="/"||u.search||u.hash||u.port)return null;}catch{return null;}
 return {url,token,secret};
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
export async function admitVisitor(request:Request,env:Env,fetcher=fetch,now=Date.now()){
 const identity=visitorIdentity(request,env);
 if(!identity)return {status:503,cookie:""};
 const config=sharedConfig(env);
 const hash=(s:string)=>config?createHmac("sha256",config.secret).update(s).digest("hex"):createHash("sha256").update(s).digest("hex");
 const network=hash(identity.network),visitor=hash(identity.network+":"+identity.id);
 let status=200;
 if(config){
  try{
   const minute=Math.floor(now/60000),prefix="{kevin-portfolio-admission}:"+minute+":";
   const r=await fetcher(config.url,{method:"POST",headers:{Authorization:"Bearer "+config.token,"Content-Type":"application/json"},body:JSON.stringify(["EVAL",admissionScript,2,prefix+"v:"+visitor,prefix+"n:"+network,String(limits.requestsPerMinute),String(networkLimit)]),signal:AbortSignal.timeout(2500),cache:"no-store",redirect:"error"});
   const data=r.ok?await r.json():null;
   status=data?.result===1?200:data?.result===0?429:503;
  }catch{status=503;}
 }else if(env.VERCEL==="1"){status=503;} // Hosted API requires shared quota; no silent production bypass.
 else status=localAdmission(visitor,network,now)?200:429;
 return {status,cookie:identity.cookie};
}
