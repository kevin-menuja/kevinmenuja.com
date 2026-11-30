import {RepositoryOverview} from "../components/repository-evidence";
import {verifiedRepository} from "../github/catalog";
import { StructuredData } from "../components/structured-data";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, FolderOpen } from "lucide-react";
import { SiteNav } from "../components/site-nav";
import { SiteFooter } from "../components/ui";
import { Icon } from "../components/ui-icon";
import { BrandIcon } from "../components/brand-icon";
import { ProjectShowcase } from "../components/project-showcase";
import { github, projects, profileRepository } from "../projects";

export const metadata:Metadata={
 title:"Projects & Work — Kevin Menuja",
 description:"Explore the complete project catalog: business software, academic applications, AI prototypes, websites and GitHub repositories.",
 alternates:{canonical:"/work"}
};

export default function WorkPage(){
 return <>
    <StructuredData page="work"/>
  <a className="skip" href="#main">Skip to content</a>
  <SiteNav/>
  <main id="main" className="shell case-page work-page">
   <nav className="case-nav" aria-label="Breadcrumb"><Link prefetch={false} href="/"><Icon icon={ArrowLeft} size="sm"/> Home</Link><span>PORTFOLIO / WORK</span></nav>
   <section id="work" className="work-catalog" aria-labelledby="work-title">
    <header className="section-head work-heading">
     <div><p className="eyebrow"><span className="section-number">01</span> COMPLETE PORTFOLIO</p><h1 id="work-title">Projects &amp; <em>work.</em></h1></div>
     <p className="section-description">Explore my complete collection of business applications, academic projects, websites and AI prototypes. Filter by category or search by technology.</p>
    </header>
    <div className="work-catalog-intro">
     <span><Icon icon={FolderOpen} size="md"/><strong>{projects.length} projects</strong></span>
     <a className="button secondary" target="_blank" rel="noopener noreferrer" aria-describedby="external-new-tab-note" href={github+"?tab=repositories"}><BrandIcon icon={"github"} size="sm"/> GitHub repositories <Icon icon={ArrowUpRight} size="sm"/></a>
    </div>
    <h2 className="work-catalog-label">Project catalog</h2>
    <ProjectShowcase projects={projects}/>
   </section>
   <RepositoryOverview/>
   {verifiedRepository("kevin-menuja")&&<section className="case-block work-repository-section" aria-labelledby="repository-heading">
    <p className="eyebrow">ADDITIONAL GITHUB REPOSITORY</p>
    <h2 id="repository-heading">Profile &amp; documentation</h2>
    <p>The account profile repository is included separately because it documents my professional background rather than an application. The catalog above includes the other projects in my reviewed GitHub inventory and my local OpsPilot AI prototype.</p>
    <a className="button secondary" target="_blank" rel="noopener noreferrer" aria-describedby="external-new-tab-note" href={profileRepository.url}><BrandIcon icon={"github"} size="sm"/> {profileRepository.name} <Icon icon={ArrowUpRight} size="sm"/></a>
   </section>}
  </main>
  <SiteFooter/>
 </>;
}
