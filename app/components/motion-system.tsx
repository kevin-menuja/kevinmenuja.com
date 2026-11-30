"use client";

import {useEffect,useRef,useSyncExternalStore} from "react";
import {usePathname} from "next/navigation";

function prefersReduced(){return window.matchMedia("(prefers-reduced-motion: reduce)").matches;}
function readMotion(){return !prefersReduced();}
function subscribeMotion(listener:()=>void){
 const mq=window.matchMedia("(prefers-reduced-motion: reduce)");
 mq.addEventListener("change",listener);return()=>mq.removeEventListener("change",listener);
}
const serverFalse=()=>false;

/** Progressive enhancement: content remains visible and native scrolling works without JS. */
export function MotionSystem(){
  const pathname=usePathname();
  const progress=useRef<HTMLDivElement>(null);
  const active=useSyncExternalStore(subscribeMotion,readMotion,serverFalse);
  useEffect(()=>{
    document.documentElement.classList.toggle("motion-disabled",!active);
    return()=>document.documentElement.classList.remove("motion-disabled");
  },[active]);
  useEffect(()=>{
    if(!active)return;
    if(!window.matchMedia("(min-width:1281px) and (pointer:fine)").matches){
      document.documentElement.classList.add("motion-active","native-motion");
      // Native scroll: no scroll-timeline or continuous RAF on touch/tablet.
      let frame=0;
      const update=()=>{frame=0;const max=document.documentElement.scrollHeight-window.innerHeight;if(progress.current)progress.current.style.transform="scaleX("+Math.min(1,Math.max(0,max>0?window.scrollY/max:0))+")";};
      const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
      window.addEventListener("scroll",schedule,{passive:true});
      window.addEventListener("resize",schedule,{passive:true});
      if(window.scrollY>0)schedule();
      return()=>{cancelAnimationFrame(frame);window.removeEventListener("scroll",schedule);window.removeEventListener("resize",schedule);document.documentElement.classList.remove("motion-active","native-motion");};
    }
    document.documentElement.classList.add("motion-active");
    let nativeFrame=0;
    const updateProgress=()=>{nativeFrame=0;const max=document.documentElement.scrollHeight-window.innerHeight;if(progress.current)progress.current.style.transform="scaleX("+Math.min(1,Math.max(0,max>0?window.scrollY/max:0))+")";};
    const scheduleProgress=()=>{if(!nativeFrame)nativeFrame=requestAnimationFrame(updateProgress);};
    window.addEventListener("scroll",scheduleProgress,{passive:true});
    window.addEventListener("resize",scheduleProgress,{passive:true});
    scheduleProgress();
    const stopNativeProgress=()=>{cancelAnimationFrame(nativeFrame);window.removeEventListener("scroll",scheduleProgress);window.removeEventListener("resize",scheduleProgress);};
    let disposed=false;
    let teardown:()=>void=()=>{};
    const start=async()=>{
      const [{gsap},{ScrollTrigger},{default:Lenis}]=await Promise.all([import("gsap"),import("gsap/ScrollTrigger"),import("lenis")]);
      if(disposed)return;
      gsap.registerPlugin(ScrollTrigger);
      // Lenis handles wheel input only. Native keyboard, touch, hash navigation and focus remain available.
      const wheel=window.matchMedia("(pointer:fine)").matches;
      const lenis=new Lenis({autoRaf:false,smoothWheel:wheel,syncTouch:false,anchors:false,stopInertiaOnNavigate:true});
      const tick=(time:number)=>lenis.raf(time*1000);
      gsap.ticker.add(tick);lenis.on("scroll",ScrollTrigger.update);
      stopNativeProgress();
      document.documentElement.classList.add("motion-active");
      const ctx=gsap.context(()=>{
        // Only animate in-view entry, never make text inaccessible or dependent on JS.
        gsap.utils.toArray<HTMLElement>(".section-head,.project,.education,.matrix,.contact,.case-details section,.architecture-explorer").forEach(el=>{
          gsap.fromTo(el,{y:14,opacity:.94},{y:0,opacity:1,duration:.55,ease:"power2.out",clearProps:"opacity,transform",scrollTrigger:{trigger:el,start:"top 92%",once:true}});
        });
        if(progress.current)gsap.to(progress.current,{scaleX:1,ease:"none",scrollTrigger:{start:0,end:()=>Math.max(1,document.documentElement.scrollHeight-window.innerHeight),scrub:true}});
      });
      const hero=document.querySelector<HTMLElement>(".cinematic-hero");
      let frame=0;
      const move=(e:PointerEvent)=>{
        if(!hero||e.pointerType!=="mouse")return;
        cancelAnimationFrame(frame);
        frame=requestAnimationFrame(()=>{
          const r=hero.getBoundingClientRect();
          hero.style.setProperty("--light-x",((e.clientX-r.left)/r.width*100).toFixed(1)+"%");
          hero.style.setProperty("--light-y",((e.clientY-r.top)/r.height*100).toFixed(1)+"%");
        });
      };
      hero?.addEventListener("pointermove",move);
      teardown=()=>{cancelAnimationFrame(frame);hero?.removeEventListener("pointermove",move);hero?.style.removeProperty("--light-x");hero?.style.removeProperty("--light-y");ctx.revert();gsap.ticker.remove(tick);lenis.destroy();document.documentElement.classList.remove("motion-active");};
    };
    // Defer enhancement until real scrolling intent; never block first paint or hydration.
    let started=false;
    const events=["wheel","keydown"] as const;
    const removeIntent=()=>{for(const event of events)window.removeEventListener(event,onIntent);};
    function onIntent(event:Event){
      if(event instanceof KeyboardEvent&&!["ArrowDown","ArrowUp","PageDown","PageUp","Home","End"," "].includes(event.key))return;
      if(started||disposed)return;
      started=true;removeIntent();
      start().catch(()=>{ /* native scroll and static content are the safe fallback */ });
    }
    for(const event of events)window.addEventListener(event,onIntent,{passive:true});
    return()=>{disposed=true;removeIntent();stopNativeProgress();teardown();document.documentElement.classList.remove("motion-active");};
  },[active,pathname]);
  return active?<div className="reading-progress" aria-hidden="true"><div ref={progress}/></div>:null;
}
