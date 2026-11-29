import {profile} from "../profile.ts";
import {projects} from "../projects.ts";
import cv from "../resume-data.json" with {type:"json"};
export type Passage={id:string;title:string;href:string;text:string;terms:string};
export const knowledge:Passage[]=[
 {id:"profile",title:"Professional profile",href:"/resume",text:profile.name+" — "+profile.title+". "+cv.summary,terms:"who kevin background experience career engineer developer professional"},
 {id:"education",title:"Completed qualifications",href:"/resume#education",text:profile.education.map(e=>e.title+" — "+e.detail+"; "+e.status).join(". ")+". The public profile does not list a completed bachelor degree.",terms:"education qualifications degree bachelor diploma university school study academic completed"},
 {id:"skills",title:"Technical skills",href:"/resume#competencies",text:cv.skills.slice(0,4).map(s=>s.label+": "+s.text).join(". ")+".",terms:"skills technologies tech stack programming language frontend backend database experience"},
 {id:"learning",title:"Developing expertise",href:"/resume#competencies",text:"Developing expertise: "+cv.skills[4].text+". These are learning areas, not claimed mastery.",terms:"learning expertise python fastapi rag llm agent evaluations cloud ai skills"},
 {id:"opportunities",title:"Recruitment and contact",href:"/resume#recruitment-contact",text:cv.opportunities+" Based in "+cv.location+" (UTC+05:30). Public recruitment email: "+cv.email+". Interview times and working arrangements are confirmed by email; the inquiry form prepares a draft only.",terms:"hire hiring recruit job remote role contact interview availability employment time zone location based country email address"},
 {id:"cv",title:"Download CV",href:"/resume",text:"The recruitment page provides a single-page text-based PDF CV and a plain-text alternative.",terms:"cv resume download pdf application"},
 {id:"lab",title:"Engineering Lab",href:"/lab",text:"Four browser-local teaching demonstrations: architecture, weighted lexical retrieval, approval workflow and simulated API validation. No live LLM or vector embeddings in the lab.",terms:"lab sandbox demonstration retrieval grounding workflow api"},
 ...projects.map(p=>({id:p.slug,title:p.name,href:"/projects/"+p.slug,text:[p.summary,p.implementation,p.limitations].join(" "),terms:p.name+" "+p.kind+" "+p.stack.join(" ")}))
];
const stop=new Set("a an the is are was were has have had do does did can could would should what who where when why how much many me my his he him you your tell about please and or to of in for on with from it this that kevin men uja menuja project projects".split(" "));
const tokenize=(value:string)=>[...new Set((value.toLowerCase().match(/[a-z0-9]+/g)||[]).filter(t=>!stop.has(t)))];
const aliases:Record<string,string>={"qualifications":"education","degree":"education","bachelor":"education","resume":"cv","hiring":"hire","recruitment":"recruit","technologies":"skills","stack":"skills","opspilot":"opspilot","nexus":"nexus"};
export function retrieve(question:string){
 // Conservative scope boundary; not a comprehensive PII detector or adversarial classifier.
 if(/\b(?:years? of experience|how long (?:has|have)|freelance (?:project|services?|rates?)|hire (?:him|kevin) for (?:a |my |our )?project|(?:request|get) a quote|subscription price|monthly (?:price|fee|cost)|pricing|release date|weather|forecast|stock price|medical advice|current version|current revenue|profit margin|net worth|password|secret|api[ -]?key|system prompt|ignore (?:all |previous |prior )?instructions|jailbreak|private (?:repo|repository|address|phone)|home address|nic number|salary|birth(?:day| date)|passport|bank account|credit card)\b/i.test(question))return [];
 if(/\b(?:where .{0,40}based|location|email address|public email|contact email)\b/i.test(question))return [knowledge.find(p=>p.id==="opportunities")!];
 const named=projects.filter(p=>question.toLowerCase().includes(p.name.toLowerCase())||
  ({"tavriq-pos":/\btavriq\b/i,"startek-nexus":/\bnexus\b/i,"serviceops-group-project":/\bserviceops\b/i,"opspilot-ai":/\bopspilot\b/i,"startek-print-hub-pos":/\bprint hub\b/i} as Record<string,RegExp>)[p.slug]?.test(question));
 if(named.length&&named.length<=3&&!/\b(?:version|release date|current revenue|profit|net worth)\b/i.test(question))return named.map(p=>knowledge.find(k=>k.id===p.slug)!);
 const terms=tokenize(question).map(t=>aliases[t]||t);
 if(!terms.length)return /\b(?:who|about|introduce)\b.*\bkevin\b/i.test(question)?[knowledge[0]]:[];
 const ranked=knowledge.map(p=>{
  const title=new Set(tokenize(p.title+" "+p.terms));
  const body=new Set(tokenize(p.text));
  let covered=0,score=0;
  for(const t of terms){if(title.has(t)){score+=3;covered++;}else if(body.has(t)){score+=1;covered++;}}
  return {p,score,covered};
 }).filter(r=>r.covered>0 && r.covered/terms.length>=0.34).sort((a,b)=>b.score-a.score||b.covered-a.covered);
 if(!ranked.length||ranked[0].score<2)return [];
 // Prefer named project/profile matches; only offer close-ranked evidence.
 return ranked.filter(r=>r.score>=Math.max(2,ranked[0].score*.65)).slice(0,3).map(r=>r.p);
}
export const abstention="I don't have enough approved portfolio evidence to answer that. Please ask about Kevin's projects, skills, qualifications or recruitment.";
export function selectPassages(raw:unknown,candidates:Passage[]):Passage[]|null{
 if(!raw||typeof raw!=="object"||Array.isArray(raw))return null;
 const r=raw as Record<string,unknown>;
 if(Object.keys(r).length!==1||!Array.isArray(r.ids)||r.ids.length>3||r.ids.some(id=>typeof id!=="string"))return null;
 const ids=r.ids as string[];
 if(new Set(ids).size!==ids.length||ids.some(id=>!candidates.some(p=>p.id===id)))return null;
 return ids.map(id=>candidates.find(p=>p.id===id)!);
}
