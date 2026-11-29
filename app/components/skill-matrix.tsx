"use client";

import { CodeXml, Database, BrainCircuit, Braces, Workflow, Wrench, ListChecks, ShieldCheck } from "lucide-react";
import { BrandIcon } from "./brand-icon";
import { Icon } from "./ui-icon";
import {useState} from "react";

const groups=[
  {id:"frontend",index:"01",name:"Frontend",status:"Hands-on experience",skills:[["TS","TypeScript"],["Re","React"],["Nx","Next.js"],["Ht","HTML"],["Cs","CSS"]],detail:"Typed interfaces, responsive applications and component-based frontend development."},
  {id:"backend",index:"02",name:"Backend",status:"Hands-on experience",skills:[["C#","C#"],[".N","ASP.NET Core"],["Nd","Node.js"],["Ph","PHP"],["AP","REST APIs"]],detail:"Service-oriented APIs, application logic and server-rendered systems."},
  {id:"data",index:"03",name:"Data & delivery",status:"Hands-on experience",skills:[["Pg","PostgreSQL"],["My","MySQL"],["Pr","Prisma"],["Ef","EF Core"],["Gt","Git"],["Dk","Docker"]],detail:"Relational persistence, ORM integration, version control and container-based workflows."},
  {id:"ai",index:"04",name:"Applied AI",status:"Current learning focus",skills:[["Py","Python"],["Fa","FastAPI"],["LM","LLM APIs"],["Rg","RAG"],["Tc","Tool calling"],["Ev","Evaluations"],["Ag","Secure agents"]],detail:"Building on practical AI-assisted development, prompt engineering and AI agent familiarity. These integration topics are a current specialization, not a claim of completed AI deployments."}
];

const brandSkills = { TS:"typescript",Re:"react",Nx:"nextdotjs",Ht:"html5",Cs:"css3","C#":"csharp",".N":"dotnet",Nd:"nodedotjs",Ph:"php",Pg:"postgresql",My:"mysql",Pr:"prisma",Ef:"dotnet",Gt:"git",Dk:"docker",Py:"python",Fa:"fastapi" } as const;
const conceptSkills = { AP:Braces, LM:BrainCircuit, Rg:Database, Tc:Wrench, Ev:ListChecks, Ag:ShieldCheck } as const;
function SkillGlyph({ symbol }: {symbol:string}) {
 const brand=brandSkills[symbol as keyof typeof brandSkills];
 if(brand)return <BrandIcon icon={brand} size="lg"/>;
 return <Icon icon={conceptSkills[symbol as keyof typeof conceptSkills] ?? CodeXml} size="lg"/>;
}
const groupIcons={frontend:CodeXml,backend:Workflow,data:Database,ai:BrainCircuit} as const;

export function SkillMatrix(){
  const [filter,setFilter]=useState("all");
  const visible=groups.filter(g=>filter==="all"||g.id===filter);
  return <div className="matrix">
    <div className="matrix-toolbar">
      <div className="matrix-filters" role="group" aria-label="Filter technologies">
        {[{id:"all",name:"All"},...groups].map(g=><button type="button" key={g.id} aria-pressed={filter===g.id} onClick={()=>setFilter(g.id)}>{g.name}</button>)}
      </div>
      <p className="eyebrow" aria-live="polite">{visible.reduce((n,g)=>n+g.skills.length,0)} TECHNOLOGIES &amp; TOPICS</p>
    </div>
    <div className="matrix-groups">
      {visible.map(g=><article className={"matrix-group "+(g.id==="ai"?"matrix-learning":"")} key={g.id}>
        <header><span className="eyebrow">{g.index} / {g.status}</span><h3 className="skill-heading"><Icon icon={groupIcons[g.id as keyof typeof groupIcons]} size="md"/>{g.name}</h3><p>{g.detail}</p></header>
        <ul className="matrix-tiles">{g.skills.map(([symbol,name])=><li key={name}><SkillGlyph symbol={symbol}/><strong>{name}</strong></li>)}</ul>
      </article>)}
    </div>
  </div>;
}
