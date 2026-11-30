"use client";
import { Search, LayoutGrid, BriefcaseBusiness, GraduationCap, CodeXml, Construction } from "lucide-react";
import { Icon } from "./ui-icon";

import {useState,useRef,useEffect,type ReactNode,type PointerEvent} from "react";

const categories=[{id:"all",label:"All projects",icon:LayoutGrid},{id:"business",label:"Business applications",icon:BriefcaseBusiness},{id:"academic",label:"Academic projects",icon:GraduationCap},{id:"portfolio",label:"Portfolio demos",icon:CodeXml},{id:"development",label:"In development",icon:Construction}];

export function ProjectFilter({items,showFilters=true}:{showFilters?:boolean;items:{slug:string;category:string;development?:boolean;searchText:string;card:ReactNode}[]}){
 const [category,setCategory]=useState("all");
 const [query,setQuery]=useState("");
 const frame=useRef(0);
 const activeCard=useRef<HTMLElement|null>(null);
 function resetSpotlight(){
  cancelAnimationFrame(frame.current);
  activeCard.current?.style.removeProperty("--spotlight-x");
  activeCard.current?.style.removeProperty("--spotlight-y");
  activeCard.current=null;
 }
 useEffect(()=>()=>{cancelAnimationFrame(frame.current);},[]);
 function spotlight(e:PointerEvent<HTMLDivElement>){
  if(e.pointerType!=="mouse"||!matchMedia("(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)").matches)return;
  const card=(e.target as HTMLElement).closest<HTMLElement>(".showcase-card");
  if(!card){resetSpotlight();return;}
  if(activeCard.current!==card)resetSpotlight();
  activeCard.current=card;
  const x=e.clientX,y=e.clientY;
  cancelAnimationFrame(frame.current);
  frame.current=requestAnimationFrame(()=>{
   const r=card.getBoundingClientRect();
   card.style.setProperty("--spotlight-x",(x-r.left)+"px");
   card.style.setProperty("--spotlight-y",(y-r.top)+"px");
  });
 }
 const restore=()=>{if(!showFilters)return;const params=new URLSearchParams(window.location.search);const c=params.get("category");setCategory(c&&categories.some(item=>item.id===c)?c:"all");setQuery((params.get("q")||"").slice(0,100));};
 useEffect(()=>{const sync=()=>restore();sync();window.addEventListener("popstate",sync);return()=>window.removeEventListener("popstate",sync);},[]); // eslint-disable-line react-hooks/exhaustive-deps
 function persist(nextCategory:string,nextQuery:string){setCategory(nextCategory);setQuery(nextQuery);const url=new URL(window.location.href);if(nextCategory==="all")url.searchParams.delete("category");else url.searchParams.set("category",nextCategory);if(nextQuery.trim())url.searchParams.set("q",nextQuery);else url.searchParams.delete("q");window.history.replaceState(null,"",url);}
 const words=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
 const visible=items.filter(p=>(category==="all"||(category==="development"?p.development:category===p.category))&&words.every(w=>p.searchText.toLowerCase().includes(w)));
 return <>
  {showFilters&&<div className="project-filter">
   <div className="matrix-filters showcase-filters" role="group" aria-label="Filter projects">{categories.map(c=><button type="button" key={c.id} aria-pressed={category===c.id} onClick={()=>{resetSpotlight();persist(c.id,query);}}><Icon icon={c.icon} size="sm"/>{c.label}<span className="showcase-filter-count" aria-hidden="true">{items.filter(p=>c.id==="all"||(c.id==="development"?p.development:p.category===c.id)).length}</span></button>)}</div>
   <div className="project-search"><label htmlFor="project-search">Search projects</label><div className="search-control"><Icon icon={Search} size="sm"/><input id="project-search" value={query} onChange={e=>persist(category,e.target.value)} placeholder="e.g. PostgreSQL" maxLength={100}/></div></div>
   <p className="eyebrow" role="status">{visible.length} of {items.length} projects</p>
  </div>}
  <div className="project-grid showcase-grid" onPointerMove={spotlight} onPointerLeave={resetSpotlight}>{visible.map(p=><div className="project-result" key={p.slug}>{p.card}</div>)}</div>
  {showFilters&&!visible.length&&<div className="project-empty"><p>No matching projects.</p><button type="button" className="button secondary" onClick={()=>{persist("all","");}}>Clear filters</button></div>}
 </>;
}
