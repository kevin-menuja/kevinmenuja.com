"use client";
// A full navigation is intentional when the root layout has failed.
/* eslint-disable @next/next/no-html-link-for-pages */
export default function GlobalError({reset}:{error:Error&{digest?:string};reset:()=>void}){
 return <html lang="en"><body style={{margin:0,background:"#101419",color:"#f5f7fa",fontFamily:"system-ui,sans-serif"}}><main style={{maxWidth:720,margin:"60px auto",padding:24}}><p style={{color:"#cfe8b0"}}>KEVIN MENUJA / RECOVERY</p><h1>The portfolio is temporarily unavailable.</h1><p>Please try again or return to the homepage.</p><button onClick={reset} style={{minHeight:44,padding:12}}>Try again</button> <a href="/" style={{color:"#cfe8b0"}}>Home</a></main></body></html>;
}
