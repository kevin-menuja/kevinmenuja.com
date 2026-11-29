import type {BrandName} from "./brand-names";
import Link from "next/link";
import { ArrowUpRight, BriefcaseBusiness, GraduationCap, CodeXml, CircleCheck, ExternalLink, Database, Layers, Workflow, Check, Monitor, Construction, type LucideIcon } from "lucide-react";
import { Icon } from "./ui-icon";
import { BrandIcon } from "./brand-icon";
import { ResponsiveImage } from "./responsive-image";
import { projectRepository, type Project } from "../projects";
import { caseStudies } from "../case-studies";
import { primaryDimensions } from "../project-evidence";

const brands:Partial<Record<string,BrandName>>={
 "Next.js":"nextdotjs",TypeScript:"typescript",Prisma:"prisma",PostgreSQL:"postgresql",
 "ASP.NET Core":"dotnet","C#":"csharp",".NET":"dotnet",Java:"openjdk",Android:"android",
 SQLite:"sqlite",PHP:"php",MySQL:"mysql",Bootstrap:"bootstrap",JavaScript:"javascript",React:"react","Tailwind CSS":"tailwindcss",Vite:"vite",HTML:"html5",CSS:"css3","Node.js":"nodedotjs",OpenAI:"openai"
};
const concepts:Partial<Record<string,LucideIcon>>={"EF Core":Layers,SQL:Database,Room:Database,n8n:Workflow};
const categories={
 business:{label:"Business application",icon:BriefcaseBusiness},
 academic:{label:"Academic project",icon:GraduationCap},
 portfolio:{label:"Portfolio demo",icon:CodeXml}
} as const;
const featureIcons:Record<string,readonly [LucideIcon,LucideIcon,LucideIcon]>={
 "rice-and-kottu-hut-pos":[Workflow,Check,Layers],
 "serviceops-group-project":[Layers,Workflow,Check],
 "startek-print-hub-pos":[Layers,Workflow,Check],
 "nwsdb-smart-water-billing-system":[Layers,Database,Workflow],
 "printxpress":[Check,Layers,Workflow],
 "swiftdrive-rentals":[Layers,Workflow,Check]
};

function ProjectDevice({project:p,priority=false}:{project:Project;priority?:boolean}){
 if(!p.image)return <figure className="showcase-preview"><div className="showcase-device-stage showcase-placeholder"><div className="showcase-placeholder-content"><Icon icon={p.development?Construction:Monitor} size="xl"/><strong>{p.name}</strong><span>{p.development?"Development preview pending":"Application screenshot not yet available"}</span></div></div><figcaption>{p.development?"No public development screenshot approved":"Source-backed project · no screenshot claimed"}</figcaption></figure>;
 const [width,height]=primaryDimensions[p.slug]??[1000,720];
 const phone=height>width&&p.device!=="desktop";
 return <figure className="showcase-preview">
   <div className={"showcase-device-stage"+(phone?" showcase-device-stage-phone":p.device==="desktop"?" showcase-device-stage-desktop":"")}>
     <div className={"showcase-device "+(phone?"showcase-phone":p.device==="desktop"?"showcase-desktop":"showcase-laptop")}>
       <div className="showcase-device-screen">

         <ResponsiveImage src={p.image} alt={p.imageAlt??p.name+" application screenshot"} width={width} height={height} sizes={phone?"(max-width: 480px) 150px, 210px":"(max-width: 720px) 76vw, (max-width: 1100px) 35vw, 440px"} className="project-img" loading={priority?"eager":"lazy"} fetchPriority={priority?"high":"auto"}/>
       </div>

     </div>
   </div>
   <figcaption>{p.imageNote}</figcaption>
 </figure>;
}

export function ProjectCard({project:p,priority=false}:{project:Project;priority?:boolean}){
 const study=caseStudies[p.slug];
 const category=categories[study.category];
 const icons=featureIcons[p.slug]??[CircleCheck,CircleCheck,CircleCheck];
 const detail="/projects/"+p.slug;
 const repo=projectRepository(p);
 return <article className="project showcase-card" aria-labelledby={"showcase-"+p.slug}>
   <Link prefetch={false} href={detail} className="project-visual showcase-visual" aria-label={p.image?(p.imageNote??"Application screenshot")+" — read "+p.name+" case study":undefined}>
     <ProjectDevice project={p} priority={priority}/>
   </Link>
   <div className="project-info showcase-info">
     <div className="showcase-meta">
       <span className="showcase-category"><Icon icon={category.icon} size="xs"/>{category.label}</span>
       <span className="showcase-status" title="Status from the documented project case study"><Icon icon={p.development?Construction:CircleCheck} size="xs"/>{study.status}</span>
     </div>
     <p className="showcase-index"><span>{p.number}</span> / {p.kind}</p>
     <h3 id={"showcase-"+p.slug}><Link prefetch={false} href={detail}>{p.name}</Link></h3>
     <p className="showcase-summary">{p.summary}</p>
     <ul className="tags showcase-tags" aria-label="Technologies">{p.stack.map(t=><li key={t}>{brands[t]?<BrandIcon icon={brands[t]} size="xs"/>:<Icon icon={concepts[t]??CodeXml} size="xs"/>}{t}</li>)}</ul>
     <ul className="showcase-features" aria-label="Key project features">{study.features.slice(0,3).map((f,i)=><li key={f}><Icon icon={icons[i]} size="md"/><span>{f}</span></li>)}</ul>
     <div className="project-links showcase-actions">
       <Link prefetch={false} href={detail} className="button primary case-link">Case study <Icon icon={ArrowUpRight} size="sm"/></Link>
       {repo&&<a target="_blank" rel="noopener noreferrer" aria-describedby="external-new-tab-note" className="button secondary" href={repo} aria-label={"GitHub — source code for "+p.name}><BrandIcon icon={"github"} size="sm"/> GitHub <Icon icon={ArrowUpRight} size="xs"/></a>}
       {p.live&&<a target="_blank" rel="noopener noreferrer" aria-describedby="external-new-tab-note" className="showcase-demo" href={p.live}>{p.slug==="rice-and-kottu-hut-pos"?"Evaluation demo":"Application"} <Icon icon={ExternalLink} size="xs"/></a>}
     </div>
   </div>
 </article>;
}
