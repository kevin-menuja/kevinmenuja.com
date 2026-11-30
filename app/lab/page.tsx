import type {Metadata} from "next";
import Link from "next/link";
import {ArrowLeft,ArrowRight,ShieldCheck,FlaskConical} from "lucide-react";
import {Icon} from "../components/ui-icon";
import {SiteNav} from "../components/site-nav";
import {SiteFooter} from "../components/ui";
import {ArchitectureDemo,RetrievalDemo,WorkflowDemo,ApiDemo} from "./demos";

export const metadata:Metadata={title:"Engineering Lab — Kevin Menuja",description:"Explore interactive software architecture, evidence retrieval, approval workflows and API validation through synthetic-data engineering demonstrations.",alternates:{canonical:"/lab"}};
export default function LabPage(){
 return <>
  <a className="skip" href="#main">Skip to content</a><SiteNav/>
  <main id="main" className="shell case-page lab-page">
   <nav className="case-nav" aria-label="Breadcrumb"><Link prefetch={false} href="/"><Icon icon={ArrowLeft} size="sm"/> Home</Link><span>PORTFOLIO / LAB</span></nav>
   <header className="lab-header"><p className="eyebrow"><Icon icon={FlaskConical} size="sm"/> INTERACTIVE ENGINEERING / SANDBOX</p><h1>Engineering <em>lab.</em></h1><p>Explore the logic behind intelligent, reliable software. Four interactive demonstrations of system boundaries, evidence retrieval, human-controlled automation and API contracts.</p></header>
   <aside className="lab-notice"><Icon icon={ShieldCheck} size="lg"/><div><strong>Synthetic data. Local execution.</strong><p>These are executable teaching models, not live customer systems. Inputs stay in the browser state of the demo, with no connected database, LLM or external workflow. Reset or reload to discard them.</p></div></aside>
   <nav className="lab-index" aria-label="Lab demonstrations">{[["architecture","Architecture"],["retrieval","Retrieval"],["workflow","Workflow"],["api","API playground"]].map(([id,label])=><a key={id} href={"#"+id}>{label}<Icon icon={ArrowRight} size="sm"/></a>)}</nav>
   <ArchitectureDemo/><RetrievalDemo/><WorkflowDemo/><ApiDemo/>
   <section className="lab-footer"><h2>Explore the real projects.</h2><p>See the implementation evidence, trade-offs and release boundaries behind my engineering work.</p><Link prefetch={false} className="button primary" href="/work">View projects &amp; work <Icon icon={ArrowRight} size="sm"/></Link></section>
  </main><SiteFooter/>
 </>;
}
