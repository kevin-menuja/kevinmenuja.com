import {ArrowLeft,ArrowRight,ArrowDown,Clock3,CodeXml,BookOpen} from "lucide-react";
import {Icon} from "../../components/ui-icon";
import Link from "next/link";
import {notFound} from "next/navigation";
import type {Metadata} from "next";
import {articles,readingMinutes} from "../../insights-data";
import {examples} from "../../insights-examples";
import {caseStudies,sourceUrl} from "../../case-studies";
import {projects,projectRepository} from "../../projects";
import {SiteNav} from "../../components/site-nav";
import {SiteFooter,Arrow} from "../../components/ui";
export function generateStaticParams(){return articles.map(a=>({slug:a.slug}));}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{
 const {slug}=await params;const a=articles.find(x=>x.slug===slug);
 return a?{title:a.title+" — Kevin Menuja",description:a.description,alternates:{canonical:"/insights/"+slug},openGraph:{type:"article",title:a.title,description:a.description,url:"/insights/"+slug,authors:["Kevin Menuja"],section:a.category},twitter:{card:"summary",title:a.title,description:a.description}}:{};
}
export default async function Article({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const a=articles.find(x=>x.slug===slug);if(!a)notFound();
 const study=caseStudies[a.project],project=projects.find(p=>p.slug===a.project);
 const repo=project?projectRepository(project):undefined;
 const example=examples[a.slug],idx=articles.indexOf(a),related=articles.filter(x=>x.slug!==a.slug).sort((x,y)=>Number(y.category===a.category)-Number(x.category===a.category)).slice(0,3);
 const structured={"@context":"https://schema.org","@type":"TechArticle",headline:a.title,description:a.description,articleSection:a.category,author:{"@type":"Person",name:"Kevin Menuja",url:"https://kevinmenuja.com/"},mainEntityOfPage:"https://kevinmenuja.com/insights/"+slug,inLanguage:"en"};
 return <><a className="skip" href="#main">Skip to content</a><SiteNav/><main id="main" className="shell case-page publication-page"><nav className="case-nav" aria-label="Breadcrumb"><Link prefetch={false} href="/insights"><Icon icon={ArrowLeft} size="sm"/> All insights</Link><span>{a.category}</span></nav><article className="insight-article"><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structured).replace(/</g,"\\u003c")}}/><header className="case-head"><p className="eyebrow">{a.category} / ENGINEERING NOTE</p><h1>{a.title}</h1><p className="lead">{a.description}</p><div className="publication-byline"><span>Kevin Menuja · Portfolio learning notes</span><span><Icon icon={Clock3} size="sm"/> {readingMinutes(a)} min read</span></div></header><nav className="insight-toc" aria-label="Article contents"><p className="eyebrow">IN THIS ARTICLE</p><ol>{a.sections.map((s,i)=><li key={s.title}><a href={"#section-"+(i+1)}>{s.title}</a></li>)}</ol></nav>{a.sections.map((s,i)=><section key={s.title} id={"section-"+(i+1)} className="case-block insight-section"><h2>{s.title}</h2>{s.paragraphs.map(p=><p key={p}>{p}</p>)}
 {i===0&&example&&<figure className="insight-diagram"><figcaption>Conceptual architecture / workflow</figcaption><ol>{example.steps.map((step,j)=><li key={step}><span className="insight-diagram-step"><span className="eyebrow">0{j+1}</span><strong>{step}</strong></span>{j<example.steps.length-1&&<Icon icon={ArrowDown} size="sm"/>}</li>)}</ol><p>Conceptual illustration, not a complete deployment diagram.</p></figure>}
 {i===1&&example&&<figure className="insight-code"><figcaption><Icon icon={CodeXml} size="sm"/> {example.language} · Illustrative example</figcaption><pre tabIndex={0} aria-label={example.language+" code example"}><code>{example.code}</code></pre><p>{example.caption}</p></figure>}</section>)}
 <section className="case-block"><h2>Related evidence</h2><p>{repo&&study?.revision&&a.source?"The linked documentation is pinned to the source revision recorded in the case study.":"The public case study records the reviewed scope and verification limitations. Private or unpublished source links are not exposed."} General recommendations and illustrative snippets are not claims of implemented project behavior.</p><div className="actions"><Link prefetch={false} className="button primary" href={"/projects/"+a.project}>Project case study <Icon icon={ArrowRight} size="sm"/></Link>{repo&&study?.revision&&a.source&&<a target="_blank" rel="noopener noreferrer" aria-describedby="external-new-tab-note" className="button secondary" href={sourceUrl(a.project,study.revision,a.source)}>Source documentation <Arrow/></a>}{a.slug==="grounded-retrieval-assistants"&&<Link prefetch={false} className="button secondary" href="/assistant">Try portfolio assistant <Icon icon={ArrowRight} size="sm"/></Link>}{a.slug==="approval-gated-ai-workflows"&&<Link prefetch={false} className="button secondary" href="/lab#workflow">Try workflow lab <Icon icon={ArrowRight} size="sm"/></Link>}</div></section>
 <nav className="insight-pagination" aria-label="Previous and next articles">{idx>0&&<Link prefetch={false} href={"/insights/"+articles[idx-1].slug}><Icon icon={ArrowLeft} size="sm"/><span><small>Previous article</small>{articles[idx-1].title}</span></Link>}{idx<articles.length-1&&<Link prefetch={false} href={"/insights/"+articles[idx+1].slug}><span><small>Next article</small>{articles[idx+1].title}</span><Icon icon={ArrowRight} size="sm"/></Link>}</nav>
 <section className="case-block insight-related"><h2>Continue reading</h2>{related.map(r=><Link key={r.slug} prefetch={false} href={"/insights/"+r.slug}><Icon icon={BookOpen} size="sm"/><span>{r.title}<small>{r.category} · {readingMinutes(r)} min read</small></span><Icon icon={ArrowRight} size="sm"/></Link>)}</section>
 </article></main><SiteFooter/></>;
}
