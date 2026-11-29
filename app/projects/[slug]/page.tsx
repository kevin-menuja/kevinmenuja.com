import {RepositoryEvidence} from "../../components/repository-evidence";
import { flagshipEvidence } from "../../flagship-evidence";
import { FlagshipOverview, FlagshipTechnicalDetail, FlagshipVerification } from "../../components/flagship-case-study";
import { ArrowLeft, ArrowRight, CodeXml, ExternalLink } from "lucide-react";
import { Icon } from "../../components/ui-icon";
import Link from "next/link";
import {notFound} from "next/navigation";
import type {Metadata} from "next";
import {projects,projectRepository} from "../../projects";
import {SiteNav} from "../../components/site-nav";
import {Arrow,TechTags,SiteFooter} from "../../components/ui";
import {ProjectGallery,ArchitectureExplorer} from "../../components/project-gallery";
import {CaseStudyDetail} from "../../components/case-study-detail";

export function generateStaticParams(){return projects.map(p=>({slug:p.slug}))}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{
  const {slug}=await params;const p=projects.find(x=>x.slug===slug);
  return p?{title:p.name+" — Kevin Menuja",description:p.summary,alternates:{canonical:"/projects/"+p.slug}}:{};
}

export default async function ProjectPage({params}:{params:Promise<{slug:string}>}){
  const {slug}=await params;
  const index=projects.findIndex(x=>x.slug===slug);
  const p=projects[index];
  if(!p)notFound();
  const next=projects[(index+1)%projects.length];
  const repo=projectRepository(p);
  const flagship=flagshipEvidence[slug];
  return <>
    <a className="skip" href="#main">Skip to content</a>
    <SiteNav/>
    <main id="main" className="shell case-page">
      <nav className="case-nav" aria-label="Breadcrumb"><Link prefetch={false} href="/work"><Icon icon={ArrowLeft} size="sm"/> All work</Link><span>PROJECT / {p.number}</span></nav>
      <header className="case-head">
        <p className="eyebrow">{p.kind}</p>
        <h1>{p.name}</h1>
        <p className="lead">{p.summary}</p>
        <TechTags items={p.stack}/>
        <div className="actions">{repo&&<a target="_blank" rel="noopener noreferrer" aria-describedby="external-new-tab-note" className="button primary" href={repo}>View repository <Icon icon={CodeXml} size="sm"/></a>}{repo&&p.doc&&<a target="_blank" rel="noopener noreferrer" aria-describedby="external-new-tab-note" className="button secondary" href={repo+"/blob/main/"+p.doc}>Source documentation <Arrow/></a>}{p.live&&<a target="_blank" rel="noopener noreferrer" aria-describedby="external-new-tab-note" className="button secondary" href={p.live}>{p.slug==="rice-and-kottu-hut-pos"?"Evaluation deployment":"Application"} <Icon icon={ExternalLink} size="sm"/></a>}</div>
      </header>
      {flagship&&<FlagshipOverview evidence={flagship}/>}
      <ProjectGallery project={p}/>
      <ArchitectureExplorer slug={p.slug} override={flagship?.architecture}/>
      {flagship&&<FlagshipTechnicalDetail evidence={flagship}/>}
      <div className="case-details">{[["Problem",p.problem],["Implementation",p.implementation],["Engineering evidence",p.evidence],["Scope & limitations",p.limitations]].map(([title,body],i)=><section key={title}><span className="eyebrow">0{i+1}</span><h2>{title}</h2><p>{body}</p></section>)}</div>
      <CaseStudyDetail slug={p.slug} decisionsOverride={flagship?.decisions}/>
      {flagship&&<FlagshipVerification evidence={flagship}/>}
      {repo&&<RepositoryEvidence slug={slug}/>}
      <Link prefetch={false} className="next-project" href={"/projects/"+next.slug}><div><p className="eyebrow">NEXT PROJECT / {next.number}</p><h2>{next.name}</h2></div><Icon icon={ArrowRight} size="sm"/></Link>
    </main>
    <SiteFooter/>
  </>;
}
