"use client";
import {useState,useEffect,type ReactNode} from "react";
import {Search} from "lucide-react";
import {Icon} from "../components/ui-icon";
type Item={slug:string;category:string;search:string;card:ReactNode};
export function InsightDiscovery({items}:{items:Item[]}){
 const [query,setQuery]=useState(""),[category,setCategory]=useState("All");
 const categories=["All",...new Set(items.map(a=>a.category))];
 const restore=()=>{const params=new URLSearchParams(window.location.search);const c=params.get("category");setCategory(c&&categories.includes(c)?c:"All");setQuery((params.get("q")||"").slice(0,100));};
 useEffect(()=>{const sync=()=>restore();sync();window.addEventListener("popstate",sync);return()=>window.removeEventListener("popstate",sync);},[]); // eslint-disable-line react-hooks/exhaustive-deps
 function persist(nextCategory:string,nextQuery:string){setCategory(nextCategory);setQuery(nextQuery);const url=new URL(window.location.href);if(nextCategory==="All")url.searchParams.delete("category");else url.searchParams.set("category",nextCategory);if(nextQuery.trim())url.searchParams.set("q",nextQuery);else url.searchParams.delete("q");window.history.replaceState(null,"",url);}
 const visible=items.filter(a=>(category==="All"||a.category===category)&&query.trim().toLowerCase().split(/\s+/).every(t=>a.search.includes(t)));
 return <>
 <section className="insight-discovery" aria-label="Find articles">
  <label htmlFor="insight-search">Search technical insights</label>
  <div className="insight-search"><Icon icon={Search} size="sm"/><input id="insight-search" type="search" value={query} maxLength={100} placeholder="Try tenant, retrieval, checkout…" onChange={e=>persist(category,e.target.value)}/></div>
  <div className="insight-filters" role="group" aria-label="Article categories">{categories.map(c=><button type="button" aria-pressed={c===category} key={c} onClick={()=>persist(c,query)}>{c} <span>{items.filter(a=>c==="All"||a.category===c).length}</span></button>)}</div>
  <p className="insight-count" role="status">{visible.length} of {items.length} articles</p>
 </section>
 <div className="insight-grid publication-grid">{visible.map(a=><div className="insight-item" key={a.slug}>{a.card}</div>)}</div>
 {!visible.length&&<div className="case-block"><h2>No matching articles</h2><p>Try a different topic or clear the filters.</p><button type="button" className="button secondary" onClick={()=>{persist("All","")}}>Clear filters</button></div>}
 </>;
}
