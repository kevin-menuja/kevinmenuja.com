import {chromium,firefox,webkit} from "playwright";
import {AxeBuilder} from "@axe-core/playwright";
import assert from "node:assert/strict";
import {mkdir,writeFile} from "node:fs/promises";
const origin=process.env.PORTFOLIO_TEST_ORIGIN||"http://127.0.0.1:43931",out="artifacts/phase11";
await mkdir(out,{recursive:true});
const report={layouts:0,scans:0,interactions:0,engines:[],screenshots:[],rateLimit:false};
try{
 for(const [name,type] of [["Chromium",chromium],["Firefox",firefox],["WebKit",webkit]]){
  const browser=await type.launch();
  try{
   const ctx=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:"reduce"});
   const page=await ctx.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));
   await page.goto(origin+"/assistant");
   for(const theme of ["dark","light"]){
    await page.evaluate(t=>{document.documentElement.dataset.theme=t;localStorage.setItem("km-theme",t);},theme);
    for(const width of name==="Chromium"?[320,375,390,430,768,1024,1280,1440,1920]:[390,768,1440]){
     await page.setViewportSize({width,height:900});await page.evaluate(()=>document.fonts.ready);
     assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+" "+theme+" "+width);
     report.layouts++;
    }
    await page.setViewportSize({width:390,height:844});
    if(await page.getByRole("button",{name:"Clear",exact:true}).isEnabled())await page.getByRole("button",{name:"Clear",exact:true}).click();
    await page.getByRole("button",{name:"What is Tavriq POS?",exact:true}).click();
    await page.getByRole("status").filter({hasText:"Response complete."}).waitFor({timeout:15000});
    assert((await page.locator(".assistant-answer").last().textContent()).includes("Under active development"));
    assert.equal(await page.locator(".assistant-citations a").last().getAttribute("href"),"/projects/tavriq-pos");
    const scan=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
    assert.deepEqual(scan.violations.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)})),[],name+" "+theme);report.scans++;report.interactions++;
    if(name==="Chromium"){for(const width of [390,1440]){
     await page.setViewportSize({width,height:900});await page.evaluate(()=>scrollTo(0,0));
     const file=out+"/"+theme+"-"+width+"-assistant.png";await page.screenshot({path:file,fullPage:true,animations:"disabled"});report.screenshots.push(file);
    }}
   }
   assert.deepEqual(errors,[],name);report.engines.push(name);console.log(name+" passed");
  }finally{await browser.close();}
 }
 const post=(body)=>fetch(origin+"/api/assistant",{method:"POST",headers:{origin,"content-type":"application/json"},body:JSON.stringify(body)});
 const fallback=await post({question:"What is Tavriq POS?",ai:true});assert.equal(fallback.status,200);
 const events=(await fallback.text()).trim().split("\n").map(JSON.parse);assert(events[0].mode.includes("Local retrieval"));
 // Exhaust the process-local rate limit after browser interaction checks.
 for(let i=0;i<21;i++){const r=await post({question:"unknown",ai:false});await r.text();if(r.status===429){assert.equal(r.headers.get("retry-after"),"60");report.rateLimit=true;break;}assert.equal(r.status,200);}
 assert(report.rateLimit);
 const sitemap=await(await fetch(origin+"/sitemap.xml")).text();assert.equal((sitemap.match(/<loc>/g)||[]).length,33);assert(sitemap.includes("https://kevinmenuja.com/assistant"));
 console.log(JSON.stringify(report));
}finally{await writeFile(out+"/browser-verification.json",JSON.stringify(report,null,2));}
