import {chromium,firefox,webkit,devices} from "playwright";
import {mkdir,writeFile} from "node:fs/promises";
import assert from "node:assert/strict";
const origin=process.env.PORTFOLIO_TEST_ORIGIN||"http://127.0.0.1:43897";
const out="artifacts/phase89-final";
const result=[];
await mkdir(out+"/screenshots",{recursive:true});
try{
 for(const [name,engine,options] of [["Chromium",chromium,{viewport:{width:1440,height:900}}],["Firefox",firefox,{viewport:{width:768,height:1024}}],["WebKit",webkit,devices["iPad (gen 7)"]],["iPhone",webkit,devices["iPhone 13"]]]){
  const browser=await engine.launch();
  try{
   const ctx=await browser.newContext({...options,reducedMotion:"reduce"});
   const page=await ctx.newPage();
   for(const route of ["/","/work"]){
    await page.goto(origin+route);
    await page.locator(".social-links").scrollIntoViewIfNeeded();
    await page.waitForFunction(()=>[...document.querySelectorAll(".social-links .brand-icon use")].every(e=>e.getBBox().width>0));
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.locator(".social-links").screenshot({path:out+"/screenshots/"+name+"-"+(route==="/"?"home":"work")+"-social.png"});
    await page.locator(".project").first().scrollIntoViewIfNeeded();
    await page.waitForFunction(()=>[...document.querySelectorAll(".project:first-of-type .brand-icon use")].slice(0,4).every(e=>e.getBBox().width>0));
    result.push({name,route,pass:true});
   }
   await page.goto(origin+"/");await page.screenshot({path:out+"/screenshots/"+name+"-homepage.png"});
  }finally{await browser.close();}
  console.log(name,"passed");
 }
}finally{await writeFile(out+"/sprite-browser-results.json",JSON.stringify(result,null,2));}
