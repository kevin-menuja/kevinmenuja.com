import { projects, projectRepository } from "../app/projects.ts";
import { caseStudies } from "../app/case-studies.ts";
import { chromium, firefox, webkit } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
const origin="http://127.0.0.1:43887";
const server=spawn(process.execPath,["node_modules/next/dist/bin/next","start","-p","43887","-H","127.0.0.1"],{stdio:"ignore"});
const dir="artifacts/work-page";
const widths=[320,375,390,430,768,1024,1280,1440,1920];
const slugs=projects.map(p=>p.slug);
const report={layouts:0,engines:[],links:[],axe:[],screenshots:[]};
try{
 await mkdir(dir,{recursive:true});
 let ready=false;
 for(let i=0;i<100;i++){try{if((await fetch(origin)).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,200));}
 assert(ready,"Server failed to start");
 for(const [name,type] of [["Chromium",chromium],["Firefox",firefox],["WebKit",webkit]]){
  const browser=await type.launch({headless:true});
  try{
   const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:"reduce"});
   const page=await context.newPage();
   const errors=[];page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error"&&!m.text().includes("Failed to load resource"))errors.push(m.text());});
   await page.goto(origin+"/work");
   for(const theme of ["dark","light"]){
    await page.evaluate(t=>{localStorage.setItem("km-theme",t);document.documentElement.dataset.theme=t;},theme);
    for(const width of name==="Chromium"?widths:[390,768,1440]){
     await page.setViewportSize({width,height:1000});
     const cards=page.locator(".showcase-card");
     assert.equal(await cards.count(),slugs.length);
     for(let i=0;i<slugs.length;i++){
      const card=cards.nth(i);
      await card.scrollIntoViewIfNeeded();
      if(projects[i].image)await card.locator(".project-img").evaluate(img=>img.decode());
      const result=await card.evaluate((e)=>{
       const box=e.getBoundingClientRect(),v=e.querySelector(".showcase-visual").getBoundingClientRect(),info=e.querySelector(".showcase-info").getBoundingClientRect(),stage=e.querySelector(".showcase-device-stage").getBoundingClientRect(),device=e.querySelector(".showcase-device")?.getBoundingClientRect();
       const issues=[];
       if(document.documentElement.scrollWidth>innerWidth)issues.push("page overflow");
       if(box.left<0||box.right>innerWidth+.5)issues.push("card overflow");
       if(device&&(device.left<stage.left-.5||device.right>stage.right+.5||device.top<stage.top-.5||device.bottom>stage.bottom+.5))issues.push("device clipping");
       if(e.querySelectorAll(".showcase-features li").length!==3)issues.push("features");
       for(const a of e.querySelectorAll(".showcase-actions a"))if(a.getBoundingClientRect().height<43.9)issues.push("touch target");
       return {issues,previewFirst:innerWidth<=720?v.top<info.top:v.left<info.left};
      });
      assert.deepEqual(result.issues,[],name+" "+theme+" "+width+" "+slugs[i]);
      assert.equal(result.previewFirst,width<=720||i%2===0,"Incorrect alternation "+width+" "+i);
     }
     report.layouts++;
     if(name==="Chromium"&&[390,768,1440].includes(width)){
      await page.locator("#work").scrollIntoViewIfNeeded();
      const first=dir+"/"+theme+"-"+width+"-card01.png";
      await cards.first().screenshot({path:first,animations:"disabled"});report.screenshots.push(first);
      const second=dir+"/"+theme+"-"+width+"-card02.png";
      await cards.nth(1).screenshot({path:second,animations:"disabled"});report.screenshots.push(second);
      const mobile=dir+"/"+theme+"-"+width+"-phone.png";
      await cards.nth(slugs.indexOf("printxpress")).screenshot({path:mobile,animations:"disabled"});report.screenshots.push(mobile);
      const section=dir+"/"+theme+"-"+width+"-heading.png";
      await page.locator("#work .section-head").screenshot({path:section,animations:"disabled"});report.screenshots.push(section);
     }
    }
    await page.setViewportSize({width:390,height:844});
    await page.evaluate(()=>window.scrollTo(0,0));
    const axe=await new AxeBuilder({page}).include("#work").withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]).analyze();
    if(axe.violations.length)console.log(JSON.stringify(axe.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary,any:n.any}))})),null,2));
    assert.deepEqual(axe.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),[],name+" "+theme+" accessibility");
    report.axe.push({engine:name,theme,violations:0});
   }
   const filter=page.getByRole("group",{name:"Filter projects"});
   for(const [label,count] of [["Business applications","business"],["Academic projects","academic"],["Portfolio demos","portfolio"],["In development","development"],["All projects","all"]].map(([label,c])=>[label,projects.filter(p=>c==="all"||(c==="development"?p.development:caseStudies[p.slug].category===c)).length])){
    const button=filter.getByRole("button",{name:label});await button.click();
    assert.equal(await button.getAttribute("aria-pressed"),"true");
    assert.equal(await button.locator(".showcase-filter-count").textContent(),String(count));
    assert.equal(await page.locator(".showcase-card").count(),count);
   }
   await page.getByRole("textbox",{name:"Search projects"}).fill("PostgreSQL");
   assert.equal(await page.locator(".showcase-card").count(),projects.filter(p=>[p.name,p.kind,p.summary,...p.stack].join(" ").toLowerCase().includes("postgresql")).length);
   await page.getByRole("textbox",{name:"Search projects"}).fill("no matching project");
   assert.equal(await page.locator(".showcase-card").count(),0);
   await page.getByRole("button",{name:"Clear filters"}).click();
   assert.equal(await page.locator(".showcase-card").count(),slugs.length);
   for(let i=0;i<slugs.length;i++){
    const card=page.locator(".showcase-card").nth(i);
    const url=await card.getByRole("link",{name:"Case study",exact:true}).getAttribute("href");
    assert.equal(url,"/projects/"+slugs[i]);
    assert.equal((await fetch(origin+url)).status,200);
    const repo=projectRepository(projects[i]);if(repo)assert.equal(await card.getByRole("link",{name:"GitHub — source code for",exact:false}).getAttribute("href"),repo);else assert.equal(await card.getByRole("link",{name:"GitHub — source code for",exact:false}).count(),0);
    if(name==="Chromium")report.links.push(url);
   }
   const demos=projects.filter(p=>p.live).map(p=>p.live);
   assert.deepEqual(await page.locator(".showcase-demo").evaluateAll(a=>a.map(x=>x.getAttribute("href"))),demos);
   if(name==="Chromium"){
    await page.setViewportSize({width:1440,height:1000});
    await page.emulateMedia({reducedMotion:"no-preference"});
    const card=page.locator(".showcase-card").nth(slugs.indexOf("serviceops-group-project"));await card.scrollIntoViewIfNeeded();
    await card.hover({position:{x:100,y:100}});
    await page.waitForFunction(()=>!!document.querySelector('article[aria-labelledby="showcase-serviceops-group-project"]').style.getPropertyValue("--spotlight-x"));
    await page.waitForFunction(()=>getComputedStyle(document.querySelector('article[aria-labelledby="showcase-serviceops-group-project"] .showcase-device')).transform!=="none");
    await page.mouse.move(0,0);
    await page.waitForFunction(()=>!document.querySelector('article[aria-labelledby="showcase-serviceops-group-project"]').style.getPropertyValue("--spotlight-x"));
    await page.emulateMedia({reducedMotion:"reduce"});
    await card.hover({position:{x:100,y:100}});
    assert.equal(await card.locator(".showcase-device").evaluate(el=>getComputedStyle(el).transform),"none");
    const path=dir+"/dark-desktop-section.png";await page.evaluate(()=>{document.documentElement.dataset.theme="dark";localStorage.setItem("km-theme","dark")});await page.locator("#work").screenshot({path,animations:"disabled"});report.screenshots.push(path);
    report.motion="Spotlight and device hover active; reset on leave; reduced motion disables transform.";
   }
   assert.deepEqual(errors,[],name+" console");
   report.engines.push({name,version:browser.version(),errors});
   console.log(name+": passed layout, filters, links, accessibility");
  }finally{await browser.close();}
 }
 console.log(JSON.stringify({layoutCombinations:report.layouts,cardChecks:report.layouts*slugs.length,axe:report.axe.length,caseStudies:report.links.length,screenshots:report.screenshots.length,motion:report.motion}));
}catch(e){report.failure=String(e);throw e}
finally{await writeFile(dir+"/verification.json",JSON.stringify(report,null,2));server.kill("SIGTERM");}
