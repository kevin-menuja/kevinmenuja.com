"use client";
import {useState} from "react";
import {ArrowRight,ArrowDown,Search,ShieldCheck,RotateCcw,Play,Check,X,Database,CodeXml,Workflow,Layers} from "lucide-react";
import {Icon} from "../components/ui-icon";
import {architectures,documents,retrieve,initialWorkflow,transition,requestExamples,simulateRequest} from "./engine";

export function ArchitectureDemo(){
 const [model,setModel]=useState(0),[step,setStep]=useState(0);
 const diagram=architectures[model],node=diagram.nodes[step];
 return <section className="lab-module" id="architecture" aria-labelledby="architecture-lab-title">
  <div className="lab-module-head"><Icon icon={Layers} size="lg"/><div><p className="eyebrow">01 / SYSTEM DESIGN</p><h2 id="architecture-lab-title">Architecture explorer</h2></div></div>
  <p>Inspect the responsibilities and trust boundaries in three representative system designs.</p>
  <div className="lab-options" role="group" aria-label="Architecture model">{architectures.map((m,i)=><button type="button" key={m.name} aria-pressed={i===model} onClick={()=>{setModel(i);setStep(0);}}>{m.name}</button>)}</div>
  <div className="lab-flow">{diagram.nodes.map((n,i)=><div key={n.title} className="lab-flow-item"><button type="button" aria-pressed={i===step} onClick={()=>setStep(i)}><span className="eyebrow">0{i+1}</span><strong>{n.title}</strong><span>{n.tech}</span></button>{i<diagram.nodes.length-1&&<><Icon icon={ArrowRight} className="lab-flow-right"/><Icon icon={ArrowDown} className="lab-flow-down"/></>}</div>)}</div>
  <div className="lab-result" aria-live="polite"><h3>{node.title}</h3><p>{node.detail}</p></div>
  <p className="lab-boundary"><Icon icon={ShieldCheck}/><span>{diagram.invariant}</span></p>
 </section>;
}
export function RetrievalDemo(){
 const [query,setQuery]=useState("How does checkout prevent duplicate orders?");
 const [result,setResult]=useState<ReturnType<typeof retrieve>|null>(null);
 return <section className="lab-module" id="retrieval" aria-labelledby="retrieval-lab-title">
  <div className="lab-module-head"><Icon icon={Database} size="lg"/><div><p className="eyebrow">02 / APPLIED AI FOUNDATIONS</p><h2 id="retrieval-lab-title">Retrieval & grounding</h2></div></div>
  <p>Run weighted lexical retrieval against five fictional documents. Inspect the evidence and source IDs. This is an extractive retrieval demo, not an LLM or vector-embedding service.</p>
  <form className="lab-form" onSubmit={e=>{e.preventDefault();setResult(retrieve(query));}}>
   <label htmlFor="lab-query">Question</label><input id="lab-query" value={query} maxLength={240} onChange={e=>setQuery(e.target.value)} required/>
   <div className="lab-actions"><button className="button primary" type="submit">Retrieve evidence <Icon icon={Search} size="sm"/></button><button className="button secondary" type="button" onClick={()=>{setQuery("What does a restore test verify?");setResult(null);}}>Try backup question</button></div>
  </form>
  <div className="lab-result" role="status" aria-live="polite">
   {!result?<p>Run retrieval to inspect the ranked sources.</p>:result.error?<p>{result.error}</p>:!result.matches.length?<p>No matching evidence. The assistant abstains.</p>:<><h3>Grounded extract</h3><p>{result.matches[0].text} [{result.matches[0].id}]</p><p className="eyebrow">RETRIEVED SOURCES / QUERY TERM COVERAGE</p><ol className="lab-sources">{result.matches.map(d=><li key={d.id}><strong>{d.id} · {d.title}</strong><span>{Math.round(d.score*100)}% weighted match</span><p>{d.text}</p><small>Matched: {d.shared.join(", ")}</small></li>)}</ol></>}
  </div>
  <details className="lab-corpus"><summary>Inspect synthetic knowledge base ({documents.length} documents)</summary><ul>{documents.map(d=><li key={d.id}><strong>{d.id} · {d.title}</strong><p>{d.text}</p></li>)}</ul></details>
 </section>;
}
export function WorkflowDemo(){
 const [state,setState]=useState(initialWorkflow);
 const act=(event:Parameters<typeof transition>[1])=>setState(s=>transition(s,event));
 return <section className="lab-module" id="workflow" aria-labelledby="workflow-lab-title">
  <div className="lab-module-head"><Icon icon={Workflow} size="lg"/><div><p className="eyebrow">03 / CONTROLLED AUTOMATION</p><h2 id="workflow-lab-title">Approval workflow</h2></div></div>
  <p>Resolve a fictional support ticket through a deterministic, approval-gated state machine. No external automation runs.</p>
  <div className="lab-metrics" aria-live="polite"><div><span>Ticket DEMO-014</span><strong>{state.ticket}</strong></div><div><span>Approval state</span><strong>{state.phase}</strong></div></div>
  <div className="lab-actions"><button type="button" className="button primary" disabled={state.phase!=="idle"} onClick={()=>act("request")}>Request resolution <Icon icon={Play} size="sm"/></button><button type="button" className="button secondary" disabled={state.phase!=="pending"} onClick={()=>act("approve")}>Approve <Icon icon={Check} size="sm"/></button><button type="button" className="button secondary" disabled={state.phase!=="pending"} onClick={()=>act("reject")}>Reject <Icon icon={X} size="sm"/></button><button type="button" className="button secondary" onClick={()=>act("reset")}>Reset <Icon icon={RotateCcw} size="sm"/></button></div>
  <div className="lab-result" aria-live="polite"><h3>Local audit trail</h3>{state.events.length?<ol className="lab-events">{state.events.map(event=><li key={event}>{event}</li>)}</ol>:<p>No events yet. Request resolution to begin.</p>}</div>
  <p className="lab-boundary"><Icon icon={ShieldCheck}/><span>Only a pending request may be approved or rejected. Repeated decisions cannot create another transition.</span></p>
 </section>;
}
export function ApiDemo(){
 const [method,setMethod]=useState<"GET"|"POST">("POST"),[body,setBody]=useState<string>(requestExamples.valid);
 const [response,setResponse]=useState<ReturnType<typeof simulateRequest>|null>(null);
 return <section className="lab-module" id="api" aria-labelledby="api-lab-title">
  <div className="lab-module-head"><Icon icon={CodeXml} size="lg"/><div><p className="eyebrow">04 / API ENGINEERING</p><h2 id="api-lab-title">API request playground</h2></div></div>
  <p>Execute a local request handler and inspect REST-shaped responses, validation errors and rejected privilege fields. No HTTP request is sent; nothing is persisted.</p>
  <form className="lab-form" onSubmit={e=>{e.preventDefault();setResponse(simulateRequest(method,body));}}>
   <div className="lab-endpoint"><label htmlFor="lab-method">Method</label><select id="lab-method" value={method} onChange={e=>{setMethod(e.target.value==="GET"?"GET":"POST");setResponse(null);}}><option>POST</option><option>GET</option></select><code>/demo/tickets</code></div>
   {method==="POST"&&<><div className="lab-options" role="group" aria-label="Request examples">{([["valid","Valid payload"],["invalid","Invalid fields"],["injection","Unexpected role"]] as const).map(([key,label])=><button type="button" key={key} onClick={()=>{setBody(requestExamples[key]);setResponse(null);}}>{label}</button>)}</div><label htmlFor="lab-json">JSON request body (max 1,000 characters)</label><textarea id="lab-json" value={body} maxLength={1000} rows={5} spellCheck={false} onChange={e=>setBody(e.target.value)}/></>}
   <button className="button primary" type="submit">Run local request <Icon icon={Play} size="sm"/></button>
  </form>
  <div className="lab-result" role="status" aria-live="polite">{response?<><h3>{response.status} {response.reason}</h3><pre>{JSON.stringify(response.body,null,2)}</pre></>:<p>Run a request to view the simulated HTTP status and JSON response.</p>}</div>
 </section>;
}
