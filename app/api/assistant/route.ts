import {readBoundedJson} from "../../security/request-body";
import {requestContext} from "../../security/telemetry";
import {retrieve,abstention,type Passage} from "../../assistant/knowledge";
import {limits,validOrigin} from "../../assistant/controls";
import {admitVisitor,type AdmissionFailure} from "../../assistant/admission";
import {chooseWithModel} from "../../assistant/provider";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const headers={"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"};
export const maxDuration=20;
export async function POST(request:Request){
 const context=requestContext(process.env);
 const fail=(status:number,error:string,outcome:Parameters<typeof context.finish>[1],cookie="",admissionFailure?:AdmissionFailure)=>{
  context.finish(status,outcome,"none",admissionFailure);
  return Response.json({error},{status,headers:{...headers,"X-Request-Id":context.id,...(cookie?{"Set-Cookie":cookie}:{}),...(status===429?{"Retry-After":"60"}:status===503?{"Retry-After":"30"}:{})}});
 };
 try{
 if(!validOrigin(request.headers.get("origin"),request.headers.get("host"),request.headers.get("sec-fetch-site"),process.env))return fail(403,"Only same-origin requests are accepted.","invalid_origin");
 if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get("content-type")||""))return fail(415,"Use application/json.","invalid_content_type");
 const body=await readBoundedJson(request,limits.body);
 if(!body.ok)return fail(body.status,body.status===413?"Request too large.":body.status===408?"Request timed out.":body.status===415?"Unsupported content encoding.":"Invalid JSON.",body.status===413?"body_limit":body.status===408?"body_timeout":body.status===415?"invalid_content_type":"invalid_body");
 const data=body.data as {question?:unknown;ai?:unknown}|null;
 if(!data||typeof data!=="object"||Array.isArray(data)||Object.keys(data).some(k=>!["question","ai"].includes(k))||typeof data.question!=="string"||!data.question.trim()||data.question.length>limits.question||typeof data.ai!=="boolean")return fail(400,"Enter a question of 1–400 characters.","invalid_body");
 const admission=await admitVisitor(request,process.env);
 if(admission.status===429)return fail(429,"Your request limit has been reached. Try again in a minute.","rate_limit",admission.cookie);
 if(admission.status===503)return fail(503,"The assistant is temporarily unavailable. You can still browse Work and CV.","admission_unavailable",admission.cookie,admission.failure);
 const question=data.question.trim();
 const candidates=retrieve(question);
 const model=data.ai&&candidates.length?await chooseWithModel(question,candidates,process.env,fetch,request.signal):null;
 const passages=model??candidates;
 const mode=model!==null?"AI-selected evidence":data.ai?"Local retrieval (AI unavailable or quota reached)":"Local retrieval";
 const encoder=new TextEncoder();
 // Stream verified passage events, not unchecked provider tokens.
 const stream=new ReadableStream<Uint8Array>({
  async start(controller){
   const send=(event:unknown)=>controller.enqueue(encoder.encode(JSON.stringify(event)+"\n"));
   try{
    send({type:"start",mode});
    if(!passages.length)send({type:"text",text:abstention});
    for(const p of passages as Passage[]){
     if(request.signal.aborted)break;
     send({type:"source",source:{id:p.id,title:p.title,href:p.href}});
     send({type:"text",text:p.text,sourceId:p.id});
     await new Promise(resolve=>setTimeout(resolve,45));
    }
    if(!request.signal.aborted)send({type:"done"});
    controller.close();
   }catch{/* cancelled stream: do not log user input */}
  }
 });
 context.finish(200,"success",model!==null?"model":data.ai?"fallback":"local");
 return new Response(stream,{headers:{...headers,"X-Request-Id":context.id,"Content-Type":"application/x-ndjson; charset=utf-8","X-Accel-Buffering":"no","Set-Cookie":admission.cookie}});
 }catch{return fail(500,"The assistant is temporarily unavailable. Please try again.","unexpected");}
}
