import {chromium,firefox,webkit} from "playwright";
import {AxeBuilder} from "@axe-core/playwright";
import {mkdir,writeFile} from "node:fs/promises";
import assert from "node:assert/strict";
const origin=process.env.PORTFOLIO_TEST_ORIGIN||"http://127.0.0.1:43929",out="artifacts/phase9";
const report={layouts:0,scans:0,interactions:0,engines:[],screenshots:[]};
await mkdir(out,{recursive:true});
try{
 for(const [name,type] of [["Chromium",chromium],["Firefox",firefox],["WebKit",webkit]]){
  const browser=await type.launch();
  try{
   const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:"reduce"});
   const page=await context.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));
   await page.goto(origin+"/lab");
   for(const theme of ["dark","light"]){
    await page.evaluate(t=>{localStorage.setItem("km-theme",t);document.documentElement.dataset.theme=t},theme);
    for(const width of name==="Chromium"?[320,375,390,430,768,1024,1280,1440,1920]:[390,768,1440]){
     await page.setViewportSize({width,height:900});
     await page.evaluate(()=>document.fonts.ready);
     assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+" "+theme+" "+width+" overflow");
     const controls=await page.locator(".lab-page button:not([disabled]),.lab-index a,.lab-form select,.lab-form input").evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().height));
     assert(controls.every(h=>h>=43.9),name+" small touch target");
     report.layouts++;
    }
    await page.setViewportSize({width:390,height:844});
    const requests=[];const track=r=>{if(["fetch","xhr"].includes(r.resourceType()))requests.push(r.url())};page.on("request",track);
    const a=page.locator("#architecture");await a.getByRole("button",{name:"Retrieval pipeline",exact:true}).click();await a.getByRole("button",{name:/Grounded response/}).click();assert((await a.locator(".lab-result").textContent()).includes("not invented claims"));
    const r=page.locator("#retrieval");await r.getByLabel("Question").fill("checkout duplicate orders");await r.getByRole("button",{name:"Retrieve evidence"}).click();assert((await r.locator(".lab-sources li").first().textContent()).includes("KB-02"));
    await r.getByLabel("Question").fill("quasar nebula");await r.getByRole("button",{name:"Retrieve evidence"}).click();assert((await r.getByRole("status").textContent()).includes("abstains"));
    const w=page.locator("#workflow");await w.getByRole("button",{name:"Reset"}).click();await w.getByRole("button",{name:"Request resolution"}).click();await w.getByRole("button",{name:"Reject",exact:true}).click();assert((await w.locator(".lab-metrics").textContent()).includes("rejected"));
    await w.getByRole("button",{name:"Reset"}).click();await w.getByRole("button",{name:"Request resolution"}).click();await w.getByRole("button",{name:"Approve",exact:true}).click();assert((await w.locator(".lab-metrics").textContent()).includes("resolved"));
    const api=page.locator("#api");await api.getByLabel("Method").selectOption("POST");await api.getByRole("button",{name:"Unexpected role"}).click();await api.getByRole("button",{name:"Run local request"}).click();assert((await api.getByRole("status").textContent()).includes("422"));
    await api.getByRole("button",{name:"Valid payload"}).click();await api.getByRole("button",{name:"Run local request"}).click();assert((await api.getByRole("status").textContent()).includes("201"));
    assert.deepEqual(requests,[]);page.off("request",track);report.interactions++;
    await page.evaluate(()=>scrollTo(0,0));
    const axe=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]).analyze();
    assert.deepEqual(axe.violations.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)})),[],name+" "+theme);report.scans++;
    if(name==="Chromium"){
     for(const width of [390,1440]){
      await page.setViewportSize({width,height:900});
      const file=out+"/"+theme+"-"+width+"-lab.png";await page.screenshot({path:file,fullPage:true,animations:"disabled"});report.screenshots.push(file);
     }
    }
   }
   assert.deepEqual(errors,[],name);report.engines.push(name);console.log(name+" passed");
  }finally{await browser.close();}
 }
 const xml=await (await fetch(origin+"/sitemap.xml")).text();
 assert(xml.includes(("https://"+(process.env.VERCEL_PROJECT_PRODUCTION_URL||"kevinmenuja-portfolio.vercel.app"))+"/lab"));assert.equal((xml.match(/<loc>/g)||[]).length,32);
 console.log(JSON.stringify(report));
}finally{await writeFile(out+"/browser-verification.json",JSON.stringify(report,null,2));}
