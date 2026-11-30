import {chromium,firefox,webkit} from "playwright";
import {AxeBuilder} from "@axe-core/playwright";
import assert from "node:assert/strict";
import {writeFile} from "node:fs/promises";
import {articles} from "../app/insights-data.ts";
const origin=process.env.PORTFOLIO_TEST_ORIGIN||"http://127.0.0.1:43932";
const out="artifacts/phase12";
const result={layouts:0,scans:0,routes:0,engines:[],screenshots:[]};
try {
 for(const [name,engine] of [["Chromium",chromium],["Firefox",firefox],["WebKit",webkit]]){
  const browser=await engine.launch();
  try{
   const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:"reduce"});
   const page=await context.newPage();
   const errors=[];page.on("pageerror",e=>errors.push(e.message));
   for(const route of ["/insights","/insights/multi-tenant-saas-boundaries"]){
    await page.goto(origin+route);
    for(const theme of ["dark","light"]){
     await page.evaluate(t=>{document.documentElement.dataset.theme=t;localStorage.setItem("km-theme",t)},theme);
     for(const width of name==="Chromium"?[320,375,390,430,768,1024,1280,1440,1920]:[390,768,1440]){
      await page.setViewportSize({width,height:900});
      await page.evaluate(()=>document.fonts.ready);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+" "+theme+" "+route+" "+width);
      result.layouts++;
     }
     await page.setViewportSize({width:390,height:844});
     if(route==="/insights"){
      await page.getByRole("button",{name:/Applied AI learning/}).click();
      await page.getByLabel("Search technical insights").fill("approval");
      assert.equal(await page.locator(".publication-card").count(),1);
      await page.getByLabel("Search technical insights").fill("zzznothing");
      await page.getByRole("button",{name:"Clear filters"}).click();
      assert.equal(await page.locator(".publication-card").count(),10);
     }else{
      await page.locator(".insight-toc a").last().click();
      assert(page.url().endsWith("#section-4"));
     }
     const scan=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
     assert.deepEqual(scan.violations.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)})),[],name+" "+route+" "+theme);
     result.scans++;
     if(name==="Chromium")for(const width of [390,1440]){
      await page.setViewportSize({width,height:900});await page.evaluate(()=>scrollTo(0,0));
      const file=out+"/"+theme+"-"+width+"-"+(route==="/insights"?"library":"article")+".png";
      await page.screenshot({path:file,fullPage:true,animations:"disabled"});result.screenshots.push(file);
     }
    }
   }
   for(const a of articles){
    assert([200,304].includes((await page.goto(origin+"/insights/"+a.slug)).status()));
    assert.equal(await page.locator(".insight-section").count(),4);result.routes++;
   }
   assert.deepEqual(errors,[]);result.engines.push(name);console.log(name+" passed");
  }finally{await browser.close();}
 }
 const xml=await(await fetch(origin+"/sitemap.xml")).text();
 assert.equal((xml.match(/<loc>/g)||[]).length,32);
 for(const a of articles)assert(xml.includes(("https://"+(process.env.VERCEL_PROJECT_PRODUCTION_URL||"kevinmenuja-portfolio.vercel.app"))+"/insights/"+a.slug));
 console.log(JSON.stringify(result));
}finally{await writeFile(out+"/browser-verification.json",JSON.stringify(result,null,2));}
