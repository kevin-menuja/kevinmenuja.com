import type {Metadata} from "next";
import Link from "next/link";
import {Bot,ShieldCheck,ArrowRight} from "lucide-react";
import {Icon} from "../components/ui-icon";
import {SiteNav} from "../components/site-nav";
import {SiteFooter} from "../components/ui";
import {AssistantChat} from "./chat";
export const metadata:Metadata={title:"Portfolio Assistant — Kevin Menuja",description:"Ask about Kevin Menuja's public project evidence, qualifications and technical skills with source-attributed portfolio answers.",alternates:{canonical:"/assistant"}};
export default function AssistantPage(){return <><a className="skip" href="#main">Skip to content</a><SiteNav/><main className="shell case-page assistant-page" id="main"><header className="case-head"><p className="eyebrow"><Icon icon={Bot} size="sm"/> INTELLIGENT PORTFOLIO / GROUNDED ANSWERS</p><h1>Ask <em>the portfolio.</em></h1><p className="lead">Discover the projects, technical decisions and professional background behind my work.</p></header><aside className="lab-notice"><Icon icon={ShieldCheck} size="lg"/><div><strong>Evidence first.</strong><p>Answers are retrieved from approved public portfolio text. Optional AI selects sources, but cannot invent answer text or perform actions. Questions are processed on the server; chat history is not stored by this application.</p></div></aside><AssistantChat/><div className="actions"><Link prefetch={false} className="button secondary" href="/resume">Recruitment &amp; CV <Icon icon={ArrowRight} size="sm"/></Link><Link prefetch={false} className="button secondary" href="/privacy">Privacy details <Icon icon={ArrowRight} size="sm"/></Link></div></main><SiteFooter/></>}
