import {randomUUID} from "node:crypto";
import {admissionFailures,type AdmissionFailure} from "../assistant/admission.ts";
export type Outcome="success"|"invalid_origin"|"invalid_content_type"|"invalid_body"|"body_timeout"|"body_limit"|"rate_limit"|"admission_unavailable"|"unexpected";
export type Mode="none"|"local"|"model"|"fallback";
export function requestContext(env:Record<string,string|undefined>,sink:(line:string)=>void=console.info){
 const id=randomUUID(),started=performance.now();
 const enabled=env.PORTFOLIO_LOG_REQUESTS==="1"||(env.VERCEL==="1"&&env.PORTFOLIO_LOG_REQUESTS!=="0");
 let emitted=false;
 return {id,finish(status:number,outcome:Outcome,mode:Mode="none",admissionFailure?:AdmissionFailure){
  if(emitted)return;emitted=true;
  if(enabled)try{sink(JSON.stringify({event:"assistant.request",requestId:id,status,outcome,mode,...(status===503&&outcome==="admission_unavailable"&&admissionFailure&&admissionFailures.includes(admissionFailure)?{admissionFailure}:{}),durationMs:Math.max(0,Math.round(performance.now()-started))}));}catch{/* logging must not interrupt service */}
 }};
}
