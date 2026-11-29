export const limits={question:400,body:4096,requestsPerMinute:20,paidPerDayMax:100,paidPerMinute:5,outputTokens:160} as const;
export const reserveScript="local d=tonumber(redis.call('GET',KEYS[1]) or '0'); local m=tonumber(redis.call('GET',KEYS[2]) or '0'); if d>=tonumber(ARGV[1]) or m>=tonumber(ARGV[2]) then return 0 end; redis.call('INCR',KEYS[1]); redis.call('INCR',KEYS[2]); if d==0 then redis.call('EXPIRE',KEYS[1],172800) end; if m==0 then redis.call('EXPIRE',KEYS[2],120) end; return 1";
export function paidConfig(env:Record<string,string|undefined>){
 const cap=Number(env.PORTFOLIO_AI_DAILY_CAP);
 const url=env.PORTFOLIO_REDIS_URL;
 if(env.PORTFOLIO_AI_ENABLED!=="1"||!env.OPENAI_API_KEY||!env.PORTFOLIO_REDIS_TOKEN||!url||!Number.isInteger(cap)||cap<1||cap>limits.paidPerDayMax)return null;
 try{const u=new URL(url);if(u.protocol!=="https:"||!u.hostname.endsWith(".upstash.io")||u.username||u.password||u.pathname!=="/"||u.search||u.hash||u.port)return null;}catch{return null}
 if(env.PORTFOLIO_AI_MODEL&&env.PORTFOLIO_AI_MODEL!=="gpt-4o-mini")return null;
 return {cap,url,key:env.OPENAI_API_KEY,token:env.PORTFOLIO_REDIS_TOKEN,model:env.PORTFOLIO_AI_MODEL||"gpt-4o-mini"};
}
export async function reservePaid(config:NonNullable<ReturnType<typeof paidConfig>>,fetcher=fetch,now=new Date()){
 try{
  const key="{kevin-portfolio-assistant}:day:"+now.toISOString().slice(0,10);
  const minute="{kevin-portfolio-assistant}:minute:"+now.toISOString().slice(0,16);
  const response=await fetcher(config.url,{method:"POST",headers:{"Authorization":"Bearer "+config.token,"Content-Type":"application/json"},body:JSON.stringify(["EVAL",reserveScript,2,key,minute,String(config.cap),String(limits.paidPerMinute)]),signal:AbortSignal.timeout(2500),cache:"no-store",redirect:"error"});
  if(!response.ok)return false;
  return (await response.json()).result===1;
 }catch{return false;}
}

/** Next may rewrite the internal Request.url host; use the browser-controlled Host/Origin pair.
 * Restrict non-loopback hosts to explicitly configured deployment domains.
 */
export function validOrigin(origin:string|null,host:string|null,site:string|null,env:Record<string,string|undefined>){
 if(!origin||!host||site==="cross-site")return false;
 try{
  const u=new URL(origin);
  if(u.origin!==origin||u.host!==host.toLowerCase()||u.username||u.password)return false;
  if(["localhost","127.0.0.1","[::1]"].includes(u.hostname))return env.VERCEL!=="1"&&(u.protocol==="http:"||u.protocol==="https:");
  const allowed=[env.VERCEL_PROJECT_PRODUCTION_URL,env.VERCEL_URL].filter(Boolean);
  return u.protocol==="https:"&&allowed.includes(u.host);
 }catch{return false;}
}
