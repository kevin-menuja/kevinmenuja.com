import {chromium,firefox,webkit} from "playwright";
import {AxeBuilder} from "@axe-core/playwright";
import {writeFile} from "node:fs/promises";
import assert from "node:assert/strict";
import {projects,projectRepository} from "../app/projects.ts";
const origin=process.env.PORTFOLIO_TEST_ORIGIN||"http://127.0.0.1:43933",out="artifacts/phase13";
const result={layouts:0,scans:0,engines:[],interactions:0,screenshots:[]};
try{
 for(const [name,engine] of [["Chromium",chromium],["Firefox",firefox],["WebKit",webkit]]){
  const browser=await engine.launch();
  try{
   const ctx=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:"reduce"});
   const page=await ctx.newPage();const errors=[],requests=[];
   page.on("pageerror",e=>errors.push(e.message));page.on("request",r=>{if(r.url().includes("api.github.com"))requests.push(r.url())});
   for(const route of ["/work","/projects/startek-print-hub-pos"]){
    await page.goto(origin+route);
    const section=page.locator(".github-evidence");assert.equal(await section.count(),1);
    if(route==="/work"){
     await section.locator("summary").click();
     assert.equal(await section.locator(".github-inventory-grid article").count(),projects.filter(p=>projectRepository(p)).length);
     assert.equal(await section.locator("a[href$='/startek-nexus']").count(),0);
    }else{
     assert((await section.textContent()).includes("v1.0.1"));
    }
    for(const theme of ["dark","light"]){
     await page.evaluate(t=>{document.documentElement.dataset.theme=t;localStorage.setItem("km-theme",t)},theme);
     for(const width of name==="Chromium"?[320,375,390,430,768,1024,1280,1440,1920]:[390,768,1440]){
      await page.setViewportSize({width,height:900});await page.evaluate(()=>document.fonts.ready);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+" "+route+" "+width+" overflow");
      result.layouts++;
     }
     await page.setViewportSize({width:390,height:844});
     const axe=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
     assert.deepEqual(axe.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),[],name+" "+route+" "+theme);result.scans++;
     if(name==="Chromium")for(const width of [390,1440]){
      await page.setViewportSize({width,height:900});const file=out+"/"+theme+"-"+width+"-"+(route==="/work"?"inventory":"case-study")+".png";
      await section.screenshot({path:file,animations:"disabled"});result.screenshots.push(file);
     }
    }
    result.interactions++;
   }
   assert.deepEqual(requests,[]);assert.deepEqual(errors,[]);result.engines.push(name);console.log(name+" passed");
  }finally{await browser.close();}
 }
 const xml=await(await fetch(origin+"/sitemap.xml")).text();assert.equal((xml.match(/<loc>/g)||[]).length,32);
 console.log(JSON.stringify(result));
}finally{await writeFile(out+"/browser-verification.json",JSON.stringify(result,null,2))}
