"use client";
import Link from "next/link";
export default function ErrorPage({reset}:{error:Error&{digest?:string};reset:()=>void}){
 return <main id="main" className="shell case-page"><section className="case-head"><p className="eyebrow">RECOVERY / TEMPORARY ERROR</p><h1>This page could not load.</h1><p className="lead">Try again, or return to the portfolio. No error details or private information are displayed.</p><div className="actions"><button className="button primary" onClick={reset}>Try again</button><Link className="button secondary" href="/">Home</Link><Link className="button secondary" href="/work">Work</Link><Link className="button secondary" href="/resume">CV</Link></div></section></main>;
}
