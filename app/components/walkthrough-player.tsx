"use client";
import {Download} from "lucide-react";
import {Icon} from "./ui-icon";

/** Native disclosure and media controls avoid JavaScript-dependent toggle races. */
export function WalkthroughPlayer({file,poster,label}:{file:string;poster:string;label:string}){
 const base="/media/phase8/"+file;
 return <details className="flagship-video" onToggle={e=>{if(!e.currentTarget.open)e.currentTarget.querySelector("video")?.pause();}}>
  <summary>Watch recorded walkthrough</summary>
  <video controls preload="none" playsInline width="1280" height="800" aria-label={label} style={{backgroundImage:"url("+poster+")",backgroundSize:"contain",backgroundRepeat:"no-repeat",backgroundPosition:"center"}}>
    <source src={base+".mp4"} type="video/mp4"/>
    <source src={base+".webm"} type="video/webm"/>
    Your browser does not support this video format. Use the download link or text walkthrough.
  </video>
  <a className="button secondary" href={base+".mp4"} download><Icon icon={Download} size="sm"/> Download recording (MP4)</a>
 </details>;
}
