import {chromium,firefox,webkit} from "playwright";
import {AxeBuilder} from "@axe-core/playwright";
import {spawn} from "node:child_process";
import {mkdir,writeFile} from "node:fs/promises";
import assert from "node:assert/strict";
import {featuredProjects} from "../app/projects.ts";
import {flagshipEvidence} from "../app/flagship-evidence.ts";
import {additionalScreenshots} from "../app/project-evidence.ts";
const origin="http://127.0.0.1:43894",out="artifacts/phase8.9/verification";
const server=spawn(process.execPath,["node_modules/next/dist/bin/next","start","-H","127.0.0.1","-p","43894"],{stdio:"ignore"});
const result={layouts:0,axe:[],images:0,video:[],engines:[]};
try{
 await mkdir(out,{recursive:true});
 let ready=false;for(let i=0;i<80;i++){try{if((await fetch(origin)).ok){ready=true;break}}catch{}await new Promise(r=>setTimeout(r,200))}
 assert(ready,"server not ready");
 for(const [name,type] of [["Chromium",chromium],["Firefox",firefox],["WebKit",webkit]]){
  const browser=await type.launch();
  try{
   const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:"reduce"});
   const page=await context.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));
   for(const theme of ["dark","light"]){
    for(const p of featuredProjects){
     const e=flagshipEvidence[p.slug];assert(e);
     await page.goto(origin+"/projects/"+p.slug);
     await page.evaluate(t=>{localStorage.setItem("km-theme",t);document.documentElement.dataset.theme=t},theme);
     for(const width of name==="Chromium"?[320,375,390,430,768,1024,1280,1440,1920]:[390,768,1440]){
      await page.setViewportSize({width,height:900});
      await page.evaluate(()=>document.fonts.ready);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+" "+p.slug+" "+theme+" "+width+" overflow");
      assert(await page.locator(".flagship-records article").count()>=7);
      result.layouts++;
     }
     await page.setViewportSize({width:390,height:844});
     await page.evaluate(()=>scrollTo(0,0));
     const axe=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
     result.axe.push({name,theme,slug:p.slug,violations:axe.violations.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)}))});
     assert.deepEqual(result.axe.at(-1).violations,[],name+" "+theme+" "+p.slug);
     const gallery=page.locator(".evidence-gallery");
     for(let i=0;i<1+additionalScreenshots[p.slug].length;i++){
      await gallery.locator(".case-figure img").scrollIntoViewIfNeeded();
      await gallery.locator(".case-figure img").evaluate(img=>img.decode());
      result.images++;
      if(i<additionalScreenshots[p.slug].length)await gallery.getByRole("button",{name:"Next screenshot",exact:true}).click();
     }
     await page.locator(".architecture-nodes button").last().click();
     assert.equal(await page.locator(".architecture-detail h3").textContent(),e.architecture.at(-1).title);
     if(name==="Chromium"&&theme==="dark"){
      const v=page.locator(".flagship-video video");
      await page.locator(".flagship-video summary").click();
      await v.evaluate(async el=>{el.muted=true;await el.play();});
      const state=await v.evaluate(el=>({ready:el.readyState,paused:el.paused,currentSrc:el.currentSrc}));
      assert(state.ready>=2&&!state.paused&&[e.video.file+".mp4",e.video.file+".webm"].some(file=>state.currentSrc.endsWith(file)));
      await v.evaluate(el=>el.pause());
      result.video.push(p.slug);
      await page.locator(".flagship-video summary").click();
      for(const width of [390,1440]){
       await page.setViewportSize({width,height:900});
       await page.locator(".flagship-overview").screenshot({path:out+"/"+p.slug+"-"+width+"-overview.png"});
       await page.locator(".flagship-detail").first().screenshot({path:out+"/"+p.slug+"-"+width+"-data.png"});
      }
     }
    }
   }
   assert.deepEqual(errors,[]);result.engines.push(name);
   console.log(name+" passed "+result.layouts+" cumulative layouts; "+result.axe.length+" cumulative accessibility scans");
  }finally{await browser.close();}
 }
 console.log(JSON.stringify({layouts:result.layouts,images:result.images,axe:result.axe.length,video:result.video.length,engines:result.engines}));
}finally{await writeFile(out+"/results.json",JSON.stringify(result,null,2));server.kill("SIGTERM");}
