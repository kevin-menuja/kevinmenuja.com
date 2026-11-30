import { StructuredData } from "./components/structured-data";
import { ArrowDown, ArrowRight, FileText, Mail } from "lucide-react";
import { Icon } from "./components/ui-icon";
import { BrandIcon } from "./components/brand-icon";
import {LivingPortrait} from "./components/living-portrait";
import {github,featuredProjects} from "./projects";
import {SiteNav} from "./components/site-nav";
import {Arrow,SectionHeading,SiteFooter} from "./components/ui";
import {SkillMatrix} from "./components/skill-matrix";

import {profile} from "./profile";
import {ProjectShowcase} from "./components/project-showcase";
import {ContactComposer} from "./components/contact-composer";
import {featuredArticles} from "./insights-data";
import Link from "next/link";

export const metadata={alternates:{canonical:"/"}};

export default function Home(){
  return <>
    <StructuredData page="home"/>
    <a className="skip" href="#main">Skip to content</a>
    <SiteNav/>
    <main id="main" className="shell">
      <section className="hero cinematic-hero" aria-labelledby="hero-title">
        <div className="hero-topline"><span className="eyebrow"><span className="dot"/> SOFTWARE ENGINEER / SRI LANKA</span><span className="eyebrow hero-edition">PORTFOLIO / 2026</span></div>
        <h1 id="hero-title" className="hero-wordmark">KEVIN <span>MENUJA<span className="wordmark-dot">.</span></span></h1>
        <div className="hero-scene">
          <div className="hero-copy">

            <h2 className="hero-role professional-title">{profile.titleLines.map((line,i)=><span className="role-line" key={line}>{line}{i<profile.titleLines.length-1?" ":""}</span>)}</h2>
            <p className="lead">{profile.tagline}</p>
            <div className="actions">
              <a className="button primary" href="#work">Explore my work <Icon icon={ArrowDown} size="sm"/></a>
              <a target="_blank" rel="noopener noreferrer" aria-describedby="external-new-tab-note" className="button secondary" href={github}>GitHub <BrandIcon icon={"github"} size="sm"/></a>
              <Link className="button secondary" prefetch={false} href="/resume">View CV <Icon icon={FileText} size="sm"/></Link>
            </div>
            <div className="hero-status"><span className="status-dot" aria-hidden="true"/> Open to international remote engineering opportunities</div>
          </div>
          <LivingPortrait/>
        </div>
        <div className="hero-bottomline"><a className="scroll-cue" href="#work">SCROLL TO EXPLORE <Icon icon={ArrowDown} size="sm"/></a></div>
      </section>
      <div className="strip" role="group" aria-label="Portfolio at a glance">
        <div><b>{String(featuredProjects.length).padStart(2,"0")}</b><span>Featured projects</span></div>
        <div><b>02</b><span>Completed diplomas</span></div>
        <div><b>AI</b><span>Current learning focus</span></div>
      </div>
      <section id="work" className="section" aria-label="Selected work">
        <SectionHeading index="01" label="SELECTED WORK / PROJECTS" title={<>Featured <em>projects.</em></>} description="Five selected projects spanning restaurant operations, CRM, business software, service operations and applied AI."/>
        <ProjectShowcase projects={featuredProjects} showFilters={false}/>
        <div className="section-end"><Link className="button primary" prefetch={false} href="/work">View all projects &amp; work <Icon icon={ArrowRight} size="sm"/></Link></div>
      </section>
      <section id="about" className="section about" aria-label="Professional background">
        <div className="about-copy">
          <p className="eyebrow"><span className="section-number">02</span> BACKGROUND</p>
          <h2>Engineering mindset.<br/><em>Entrepreneurial ownership.</em></h2>
          {profile.biography.map(paragraph=><p className="lead" key={paragraph}>{paragraph}</p>)}
          <a target="_blank" rel="noopener noreferrer" aria-describedby="external-new-tab-note" className="inline-link" href="https://www.linkedin.com/in/kevin-menuja-st20345403">Professional profile <Arrow/></a>
        </div>
        <div className="education">
          <p className="eyebrow">EDUCATION / COMPLETED</p>
          {profile.education.map((e,i)=><article key={e.title}><span className="timeline-index">0{i+1}</span><div><span className="education-status">{e.status}</span><h3>{e.title}</h3><p>{e.detail}</p></div></article>)}
        </div>
      </section>
      <section id="experience" className="section professional-experience" aria-labelledby="experience-title">
        <p className="eyebrow"><span className="section-number">03</span> EXPERIENCE &amp; ENTREPRENEURSHIP</p>
        <h2 id="experience-title">From business needs<br/><em>to working software.</em></h2>
        <div className="experience-grid">{profile.experience.map(e=><article key={e.title}><p className="eyebrow">{e.label}</p><h3>{e.title}</h3><p>{e.description}</p>{"link" in e&&<Link className="inline-link" prefetch={false} href={e.link}>{e.linkLabel} <Icon icon={ArrowRight} size="sm"/></Link>}</article>)}</div>
      </section>
      <section id="skills" className="section" aria-label="Technical expertise">
        <SectionHeading index="04" label="ENGINEERING TOOLKIT" title={<>From interface<br/><em>to infrastructure.</em></>}/>
        <SkillMatrix/>
        <div className="principles-grid">{profile.principles.map(p=><article key={p.title}><h3>{p.title}</h3><p>{p.description}</p></article>)}</div>
      </section>
      <section id="insights" className="section" aria-label="Technical insights">
        <SectionHeading index="05" label="TECHNICAL INSIGHTS" title={<>Engineering<br/><em>in practice.</em></>}/>
        <div className="insight-grid">{featuredArticles.map(a=><article className="case-block" key={a.slug}><p className="eyebrow">{a.category}</p><h3><Link href={"/insights/"+a.slug} prefetch={false}>{a.title}</Link></h3><p>{a.description}</p><Link className="inline-link" href={"/insights/"+a.slug} prefetch={false}>Read article <Icon icon={ArrowRight} size="sm"/></Link></article>)}</div>
        <div className="section-end"><Link className="button secondary" href="/insights" prefetch={false}>All technical insights <Icon icon={ArrowRight} size="sm"/></Link></div>
      </section>
      <section id="contact" className="contact" aria-label="Contact">
        <p className="eyebrow"><span className="section-number">06</span> CONTACT</p>
        <div className="contact-layout">
          <div><h2>Let’s discuss<br/><em>engineering roles.</em></h2><p>{profile.opportunities}</p></div>
          <div className="contact-links"><a className="button primary" href="mailto:kevinmenuja11@gmail.com">Email me <Icon icon={Mail} size="sm"/></a><a target="_blank" rel="noopener noreferrer" aria-describedby="external-new-tab-note" className="button secondary" href="https://www.linkedin.com/in/kevin-menuja-st20345403">LinkedIn <BrandIcon icon={"linkedin"} size="sm"/></a><a target="_blank" rel="noopener noreferrer" aria-describedby="external-new-tab-note" className="button secondary" href={github}>GitHub <BrandIcon icon={"github"} size="sm"/></a></div>
        </div>
        <ContactComposer/>
      </section>
    </main>
    <SiteFooter/>
  </>;
}
