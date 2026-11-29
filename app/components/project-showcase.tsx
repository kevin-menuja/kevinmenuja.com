import type { Project } from "../projects";
import { caseStudies } from "../case-studies";
import { ProjectCard } from "./project-card";
import { ProjectFilter } from "./project-filter";

/** Keep the homepage and full work catalog on the same project data and card renderer. */
export function ProjectShowcase({projects,showFilters=true}:{projects:Project[];showFilters?:boolean}){
 return <ProjectFilter showFilters={showFilters} items={projects.map((p,i)=>{
  const study=caseStudies[p.slug];
  return {slug:p.slug,category:study.category,development:p.development,searchText:[p.name,p.kind,p.summary,...p.stack].join(" "),card:<ProjectCard project={p} priority={showFilters&&i===0}/>};
 })}/>;
}
