import {WalkthroughPlayer} from "./walkthrough-player";
import { Database, CodeXml, ShieldCheck, Film, CircleCheck, Info, Clock3 } from "lucide-react";
import { Icon } from "./ui-icon";
import type { FlagshipEvidence } from "../flagship-evidence";

export function FlagshipOverview({evidence}:{evidence:FlagshipEvidence}){
 return <section className="case-block flagship-overview" aria-labelledby="flagship-overview-title">
  <p className="eyebrow">FLAGSHIP / ENGINEERING CASE STUDY</p>
  <h2 id="flagship-overview-title">Project overview</h2>
  <p>{evidence.overview}</p>
  <nav className="flagship-jumps" aria-label="Case study sections">
   {[["architecture-title","Architecture"],["data-model-title","Data model"],["api-boundary-title","Interfaces"],["demo-title","Walkthrough"],["decisions-heading","Decisions"],["verification-title","Verification"],["milestones-title","Milestones"]].map(([id,label])=><a key={id} href={"#"+id}>{label}</a>)}
  </nav>
 </section>;
}

export function FlagshipTechnicalDetail({evidence:e}:{evidence:FlagshipEvidence}){
 return <>
 <section className="case-block flagship-detail" aria-labelledby="data-model-title">
  <p className="eyebrow">PERSISTENCE / RELATIONSHIPS</p><h2 id="data-model-title"><Icon icon={Database} size="lg"/> Data model &amp; integrity</h2>
  <p>Selected source-backed relationships and invariants, not a complete database schema.</p>
  <div className="flagship-records">{e.data.map(d=><article key={d.entity}><h3>{d.entity}</h3><p>{d.relationship}</p><p className="flagship-invariant"><Icon icon={ShieldCheck} size="sm"/> <span>{d.invariant}</span></p></article>)}</div>
 </section>
 <section className="case-block flagship-detail" aria-labelledby="api-boundary-title">
  <p className="eyebrow">INTERFACE CONTRACTS</p><h2 id="api-boundary-title"><Icon icon={CodeXml} size="lg"/> API &amp; service boundaries</h2>
  <p>Read-only documentation of implemented interface responsibilities. No privileged or live endpoints are exposed by this portfolio.</p>
  <div className="flagship-records">{e.interfaces.map(i=><article key={i.boundary}><h3>{i.boundary}</h3><p>{i.operation}</p><p className="flagship-invariant"><Icon icon={ShieldCheck} size="sm"/> <span>{i.control}</span></p></article>)}</div>
 </section>
 <section className="case-block flagship-detail" aria-labelledby="demo-title">
  <p className="eyebrow">APPLICATION WALKTHROUGH</p><h2 id="demo-title"><Icon icon={Film} size="lg"/> Project demonstration</h2>
  {e.interfaceReel&&<div className="interface-reel"><h3>Latest interface highlights</h3><p>{e.interfaceReel.description}</p><video controls preload="none" playsInline width="1280" height="800" poster={e.interfaceReel.poster} aria-label="Screenshot reel"><source src={"/media/phase14/"+e.interfaceReel.file+".mp4"} type="video/mp4"/></video><p>Silent screenshot sequence, not a recording of live interaction.</p></div>}
  <p>{e.video.kind}. Silent visual demonstration; a text walkthrough is available below.</p>
  <WalkthroughPlayer file={e.video.file} poster={e.video.poster} label={e.video.kind}/>
  <ol className="flagship-steps">{e.video.steps.map(step=><li key={step}>{step}</li>)}</ol>
 </section>
 </>;
}

export function FlagshipVerification({evidence:e}:{evidence:FlagshipEvidence}){
 return <>
 <section className="case-block flagship-detail" aria-labelledby="verification-title">
  <p className="eyebrow">EVIDENCE / RELEASE GATES</p><h2 id="verification-title"><Icon icon={ShieldCheck} size="lg"/> Testing &amp; security evidence</h2>
  <div className="flagship-records">{e.verification.map(v=><article key={v.label}><p className={"flagship-evidence-kind "+(v.kind==="Open gate"?"flagship-pending":"")}><Icon icon={v.kind==="Fresh check"?CircleCheck:v.kind==="Open gate"?Clock3:Info} size="sm"/>{v.kind}</p><h3>{v.label}</h3><p>{v.detail}</p></article>)}</div>
 </section>
 <section className="case-block flagship-detail" aria-labelledby="milestones-title">
  <p className="eyebrow">DEVELOPMENT HISTORY</p><h2 id="milestones-title">Milestones &amp; changelog</h2>
  <ol className="flagship-timeline">{e.milestones.map(m=><li key={m.date+m.title}><span className="eyebrow">{m.date}</span><h3>{m.title}</h3><p>{m.detail}</p></li>)}</ol>
 </section>
 </>;
}
