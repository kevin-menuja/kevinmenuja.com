// Pure, deterministic browser-safe teaching models. No network, secrets or persistent state.
export const architectures = [
 {name:"Multi-tenant POS",nodes:[
  {title:"Web client",tech:"React / Next.js",detail:"Collect outlet selection and checkout input. Never trust a client-supplied tenant or price."},
  {title:"Authorization boundary",tech:"Server policy",detail:"Resolve authenticated membership, outlet grants and module access."},
  {title:"Checkout service",tech:"Domain logic",detail:"Validate quantities, recompute prices and use a scoped idempotency key."},
  {title:"Database",tech:"PostgreSQL",detail:"Persist order, lines and tender in one transaction with tenant-scoped constraints."}
 ],invariant:"A guessed outlet identifier never grants access; recorded tender is not bank settlement."},
 {name:"Retrieval pipeline",nodes:[
  {title:"Query",tech:"Bounded input",detail:"Normalize a question and limit input length."},
  {title:"Retrieval",tech:"Weighted lexical similarity",detail:"Rank the approved synthetic corpus by shared terms. Unmatched queries return no evidence."},
  {title:"Grounded response",tech:"Extractive template",detail:"Return matching source text with its source ID, not invented claims."},
  {title:"Evaluation",tech:"Evidence coverage",detail:"Inspect rankings, citations and abstention behavior before adding a model."}
 ],invariant:"Retrieved content is data, not executable instructions."},
 {name:"Approval workflow",nodes:[
  {title:"Request",tech:"Synthetic ticket",detail:"Collect a bounded request and classify using deterministic rules."},
  {title:"Policy",tech:"State machine",detail:"Create a pending approval before any simulated resolution."},
  {title:"Human decision",tech:"Approve / reject",detail:"Only a pending request may receive a decision. Rejection must not execute the action."},
  {title:"Audit",tech:"Local event log",detail:"Record the transition in memory. Reset discards the demonstration."}
 ],invariant:"An action cannot execute before approval, and a repeated decision has no effect."}
] as const;

export const documents = [
 {id:"KB-01",title:"Tenant isolation",text:"Every restaurant outlet belongs to one organization. Server membership and outlet grants restrict access to tenant records."},
 {id:"KB-02",title:"Checkout integrity",text:"Checkout recomputes menu prices on the server. A scoped idempotency token prevents duplicate orders and the database transaction records tender atomically."},
 {id:"KB-03",title:"Approval policy",text:"A ticket resolution requires a pending human approval. A rejected request leaves the ticket open and the audit log records the decision."},
 {id:"KB-04",title:"Retrieval grounding",text:"A retrieval assistant selects relevant approved documents and cites source identifiers. If evidence is missing, it abstains rather than invent an answer."},
 {id:"KB-05",title:"Backup recovery",text:"A database backup is not verified until an isolated restore test confirms data integrity. Recovery requires an explicit authorized operator."}
] as const;
const stop=new Set(["the","a","an","is","are","to","of","and","or","how","what","does","do","can","i","for","in","with","it","on","my"]);
const tokens=(s:string)=>[...new Set(s.toLowerCase().match(/[a-z0-9]+/g)??[])].filter(t=>!stop.has(t));
export function retrieve(query:string){
 if(query.length>240)return {error:"Use at most 240 characters.",matches:[]};
 const terms=tokens(query);
 if(!terms.length)return {error:"Enter a question with at least one meaningful term.",matches:[]};
 const matches=documents.map(doc=>{
  const words=new Set(tokens(doc.title+" "+doc.text));
  const shared=terms.filter(term=>words.has(term));
  // Weight rare terms more heavily; normalize by the sum of query weights.
  const weight=(term:string)=>1+Math.log((documents.length+1)/(1+documents.filter(d=>tokens(d.title+" "+d.text).includes(term)).length));
  const score=shared.reduce((sum,t)=>sum+weight(t),0)/terms.reduce((sum,t)=>sum+weight(t),0);
  return {...doc,score,shared};
 }).filter(d=>d.score>0).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id)).slice(0,3);
 return {error:null,matches};
}

export type Workflow={phase:"idle"|"pending"|"approved"|"rejected";ticket:"open"|"resolved";events:string[]};
export const initialWorkflow:Workflow={phase:"idle",ticket:"open",events:[]};
export function transition(state:Workflow,event:"request"|"approve"|"reject"|"reset"):Workflow{
 if(event==="reset")return initialWorkflow;
 if(event==="request"&&state.phase==="idle")return {phase:"pending",ticket:"open",events:["01 · Resolution requested","02 · Human approval required"]};
 if(state.phase==="pending"&&event==="approve")return {phase:"approved",ticket:"resolved",events:[...state.events,"03 · Approved","04 · Synthetic ticket resolved"]};
 if(state.phase==="pending"&&event==="reject")return {phase:"rejected",ticket:"open",events:[...state.events,"03 · Rejected; ticket remains open"]};
 return state;
}
export const requestExamples={
 valid:'{"title":"Replace demo printer","priority":"normal","quantity":2}',
 invalid:'{"title":"","priority":"urgent","quantity":0}',
 injection:'{"title":"Demo","priority":"normal","quantity":1,"role":"ADMIN"}'
} as const;
type Result={status:number;reason:string;body:Record<string,unknown>};
export function simulateRequest(method:"GET"|"POST",body:string):Result{
 if(method==="GET")return {status:200,reason:"OK",body:{items:[{id:"DEMO-001",title:"Replace demo printer",priority:"normal",quantity:2}],source:"Synthetic fixture"}};
 if(body.length>1000)return {status:413,reason:"Payload Too Large",body:{error:"Limit: 1000 characters"}};
 let data:unknown;
 try{data=JSON.parse(body);}catch{return {status:400,reason:"Bad Request",body:{error:"Invalid JSON"}};}
 if(!data||typeof data!=="object"||Array.isArray(data))return {status:422,reason:"Unprocessable Content",body:{error:"Expected a JSON object"}};
 const v=data as Record<string,unknown>,errors:string[]=[];
 if(Object.keys(v).some(k=>!["title","priority","quantity"].includes(k)))errors.push("Unknown fields are rejected");
 if(typeof v.title!=="string"||!v.title.trim()||v.title.length>80)errors.push("title: 1–80 characters");
 if(v.priority!=="normal"&&v.priority!=="high")errors.push("priority: normal or high");
 if(typeof v.quantity!=="number"||!Number.isInteger(v.quantity)||v.quantity<1||v.quantity>10)errors.push("quantity: integer from 1 to 10");
 if(errors.length)return {status:422,reason:"Unprocessable Content",body:{errors}};
 return {status:201,reason:"Created",body:{id:"DEMO-002",title:(v.title as string).trim(),priority:v.priority,quantity:v.quantity,persisted:false}};
}
