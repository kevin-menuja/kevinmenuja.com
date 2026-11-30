import { projects } from "../app/projects.ts";
import { chromium, firefox, webkit } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
const origin="http://127.0.0.1:43879";
const server=spawn(process.execPath,["node_modules/next/dist/bin/next","start","-p","43879","-H","127.0.0.1"],{stdio:"ignore"});
const output=process.env.ICON_EVIDENCE_DIR || "test-results/icon-system";
const widths=[320,375,390,430,768,1024,1280,1440,1920];
const socials={
 GitHub:"https://github.com/kevin-menuja",
 LinkedIn:"https://www.linkedin.com/in/kevin-menuja-st20345403",
 YouTube:"https://youtube.com/@kevinmenuja",
 Facebook:"https://www.facebook.com/share/18S9foYUWq/?mibextid=wwXIfr",
 Instagram:"https://www.instagram.com/kevsss_11",
 TikTok:"https://www.tiktok.com/@kevsss_410",
};
const results={layouts:0,engines:[],internalLinks:[],axe:[],screenshots:[],consoleErrors:[]};
try{
 await mkdir(output,{recursive:true});
 let ready=false;
 for(let i=0;i<100;i++){try{if((await fetch(origin)).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,200));}
 assert(ready,"Production server did not start");
 // Preview intentionally publishes an empty sitemap. Cover every known public page explicitly.
 const routes=["/","/resume","/privacy","/insights",...projects.map(p=>"/projects/"+p.slug),...["reliable-pos-checkout","service-oriented-architecture","preserving-financial-history","ai-assisted-engineering"].map(s=>"/insights/"+s)];
 const internal=new Set();
 for(const [name,type] of [["Chromium",chromium],["Firefox",firefox],["WebKit",webkit]]){
  const browser=await type.launch({headless:true,...(name==="Chromium"&&process.env.CHROME_EXECUTABLE?{executablePath:process.env.CHROME_EXECUTABLE}:{})});
  try{
   const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:"reduce"});
   const page=await context.newPage();
   const errors=[];
   page.on("pageerror",e=>errors.push(e.message));
   page.on("console",m=>{if(m.type()==="error"&&!m.text().includes("Failed to load resource"))errors.push(m.text());});
   for(const theme of ["dark","light"]){
    await page.goto(origin);await page.evaluate(t=>localStorage.setItem("km-theme",t),theme);
    for(const route of routes){
     await page.setViewportSize({width:390,height:844});
     assert([200,304].includes((await page.goto(origin+route,{waitUntil:"load"})).status()),"Page failed "+route);
     assert.equal(await page.locator("html").getAttribute("data-theme"),theme);
     await page.locator("footer").scrollIntoViewIfNeeded();
     await page.evaluate(()=>document.fonts.ready);
     for(const width of name==="Chromium"?widths:[390,1440]){
      await page.setViewportSize({width,height:width<768?844:900});
      await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
      const issues=await page.evaluate(()=>{
       const issues=[];
       if(document.documentElement.scrollWidth>innerWidth)issues.push("page overflow");
       const visible=e=>e.getClientRects().length>0&&getComputedStyle(e).visibility!=="hidden";
       for(const svg of document.querySelectorAll("svg.ui-icon")){
        if(!visible(svg))continue;
        const box=svg.getBoundingClientRect();
        if(box.width<13||box.height<13||box.left<-.5||box.right>innerWidth+.5)issues.push("icon clipped or undersized");
        if(svg.getAttribute("aria-hidden")!=="true"||svg.getAttribute("focusable")!=="false")issues.push("icon accessibility");
       }
       const header=[...document.querySelectorAll(".nav > a,.nav > button,.nav > .navlinks")].filter(visible).map(e=>e.getBoundingClientRect()).sort((a,b)=>a.left-b.left);
       for(let i=1;i<header.length;i++)if(header[i-1].right>header[i].left+1)issues.push("header overlap");
       for(const a of document.querySelectorAll(".social-link,.sound-toggle,.theme-toggle,.nav-toggle")){
        if(!visible(a))continue;
        const b=a.getBoundingClientRect();
        if(b.width<43.9||b.height<43.9)issues.push("small standalone target");
       }
       for(const a of document.querySelectorAll(".social-icon-frame")){
        const b=a.getBoundingClientRect();
        if(Math.abs(b.width-40)>.5||Math.abs(b.height-40)>.5)issues.push("incorrect social visual size");
       }
       return issues;
      });
      assert.deepEqual(issues,[],name+" "+theme+" "+route+" "+width);
      results.layouts++;
     }
     if(name==="Chromium"){
      for(const href of await page.locator("a[href]").evaluateAll(as=>as.map(a=>a.getAttribute("href")))){
       if(!href||href.startsWith("mailto:"))continue;
       const u=new URL(href,origin+route);
       if(u.origin===origin)internal.add(u.pathname+u.search+u.hash);
       else assert(["http:","https:"].includes(u.protocol),"Invalid link "+href);
      }
     }
     const actual=await page.locator(".social-link").evaluateAll(as=>Object.fromEntries(as.map(a=>[a.getAttribute("aria-label"),a.getAttribute("href")])));
     assert.deepEqual(actual,socials);
     if(name==="Chromium"&&["/","/resume","/privacy","/insights","/projects/serviceops-group-project","/insights/reliable-pos-checkout"].includes(route)){
      await page.setViewportSize({width:390,height:844});
      const axe=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]).analyze();
      results.axe.push({route,theme,violations:axe.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))});
      assert.deepEqual(results.axe.at(-1).violations,[],theme+" "+route+" axe");
     }
     if(name==="Chromium"&&route==="/"){
      for(const width of [390,1440]){
       await page.setViewportSize({width,height:width===390?844:900});
       await page.evaluate(()=>scrollTo(0,0));
       await page.screenshot({path:output+"/"+theme+"-"+width+"-header.png"});
       for(const [part,selector] of [["footer","footer"],["contact",".contact-composer"],["skills",".matrix"]]){
        const target=page.locator(selector);
        await target.scrollIntoViewIfNeeded();
        const path=output+"/"+theme+"-"+width+"-"+part+".png";
        await target.screenshot({path});results.screenshots.push(path);
       }
       results.screenshots.push(output+"/"+theme+"-"+width+"-header.png");
      }
     }
    }
   }
   assert.deepEqual(errors,[],name+" page/console errors");
   results.engines.push({name,version:browser.version(),routes:routes.length,errors});
   console.log(name+" complete: "+routes.length+" routes, 2 themes");
  }finally{await browser.close();}
 }
 for(const link of internal){
  const u=new URL(link,origin);
  const res=await fetch(u);
  assert(res.ok,"Broken internal link "+link+" "+res.status);
  if(u.hash){
   const html=await res.text();
   assert(html.includes('id="'+decodeURIComponent(u.hash.slice(1))+'"'),"Missing fragment "+link);
  }
  results.internalLinks.push(link);
 }
 console.log("Verified "+results.layouts+" layout combinations, "+results.internalLinks.length+" internal hrefs, "+results.axe.length+" accessibility scans.");
 // Exercise real browser clipboard on localhost and icon state transitions.
 const browser=await chromium.launch({headless:true});
 try{
  const context=await browser.newContext({permissions:["clipboard-read","clipboard-write"],viewport:{width:390,height:844}});
  const page=await context.newPage();await page.goto(origin+"/#contact");
  const form=page.locator(".contact-composer");
  await form.getByLabel("Your name").fill("Example Recruiter");
  await form.getByLabel("Email address").fill("recruiter@example.test");
  await form.getByLabel("Message",{exact:true}).fill("I would like to discuss a synthetic test opportunity.");
  await form.getByRole("button",{name:"Copy draft"}).click();
  await form.getByRole("button",{name:"Copied",exact:true}).waitFor();
  assert(await form.locator("button .lucide-check").count());
  assert((await page.evaluate(()=>navigator.clipboard.readText())).includes("recruiter@example.test"));
  await page.getByRole("button",{name:"Open navigation menu"}).focus();
  await page.keyboard.press("Enter");
  assert(await page.locator("#mobile-nav").isVisible());
  await page.keyboard.press("Escape");
  assert.equal(await page.locator("#mobile-nav").isVisible(),false);
  assert(await page.getByRole("button",{name:"Open navigation menu"}).evaluate(el=>el===document.activeElement&&el.matches(":focus-visible")));
  results.clipboard="native clipboard success and Check feedback; keyboard menu escape and focus passed";
 }finally{await browser.close();}
 console.log(results.clipboard);
}catch(error){results.failure=String(error);throw error;}
finally{await writeFile(output+"/verification.json",JSON.stringify(results,null,2));server.kill("SIGTERM");}
