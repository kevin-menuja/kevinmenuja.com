import { ArrowUpRight, ArrowUp, FileText, ShieldCheck, FolderOpen, FlaskConical } from "lucide-react";
import { Icon } from "./ui-icon";
import { SocialLinks } from "./social-links";
import Link from "next/link";
import {profile} from "../profile";

export function Arrow(){return <Icon icon={ArrowUpRight} size="sm"/>}

export function SectionHeading({index,label,title,description}:{index:string;label:string;title:React.ReactNode;description?:string}){
  return <div className="section-head">
    <div><p className="eyebrow"><span className="section-number">{index}</span> {label}</p><h2>{title}</h2></div>
    {description&&<p className="section-description">{description}</p>}
  </div>;
}

export function TechTags({items}:{items:string[]}){
  return <ul className="tags" aria-label="Technologies">{items.map(t=><li key={t}>{t}</li>)}</ul>;
}

export function SiteFooter(){
  return <footer className="shell footer">
    <div><Link prefetch={false} href="/" className="footer-brand">Kevin Menuja<span>.</span></Link><p>{profile.title} · {profile.location}</p></div>
    <div className="footer-actions"><SocialLinks/><div className="footer-links"><Link prefetch={false} href="/lab"><Icon icon={FlaskConical} size="sm"/> Engineering Lab</Link><Link prefetch={false} href="/work"><Icon icon={FolderOpen} size="sm"/> All work</Link><Link prefetch={false} href="/resume"><Icon icon={FileText} size="sm"/> CV &amp; recruitment</Link><Link href="/privacy" prefetch={false}><Icon icon={ShieldCheck} size="sm"/> Privacy &amp; analytics</Link><a href="#main"><Icon icon={ArrowUp} size="sm"/> Back to top</a></div></div>
    <span className="copyright">© 2026 Kevin Menuja</span>
  </footer>;
}
