import {chromium,firefox,webkit} from "playwright";
import {AxeBuilder} from "@axe-core/playwright";
import {writeFile,mkdir} from "node:fs/promises";
import assert from "node:assert/strict";
const origin=process.env.PORTFOLIO_TEST_ORIGIN||"http://127.0.0.1:43930";
const out="artifacts/phase10";
await mkdir(out,{recursive:true});
const report={layouts:0,scans:0,interactions:0,engines:[],screenshots:[]};
try{
 for(const [name,type] of [["Chromium",chromium],["Firefox",firefox],["WebKit",webkit]]){
  const b=await type.launch();try{
   const context=await b.newContext({viewport:{width:1440,height:900},reducedMotion:"reduce"});
   const p=await context.newPage();
   const errors=[];p.on("pageerror",e=>errors.push(e.message));await p.goto(origin+"/resume");
   for(const theme of ["dark","light"]){
    await p.evaluate(t=>{document.documentElement.dataset.theme=t;localStorage.setItem("km-theme",t)},theme);
    for(const width of name==="Chromium"?[320,375,390,430,768,1024,1280,1440,1920]:[390,768,1440]){
     await p.setViewportSize({width,height:900});await p.evaluate(()=>document.fonts.ready);
     assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+" "+theme+" "+width+" overflow");report.layouts++;
    }
    await p.setViewportSize({width:390,height:844});
    await p.locator(".recruiter-index a[href='#recruitment-contact']").click();
    const form=p.locator(".contact-composer");
    await form.getByLabel("Message").fill("");
    await form.getByLabel("Inquiry type").selectOption("Interview availability");
    await form.getByRole("button",{name:"Insert inquiry template"}).click();
    assert((await form.getByLabel("Message").inputValue()).includes("including time zone"));
    await form.getByLabel("Message").fill("Synthetic technical interview request.");
    await form.getByLabel("Inquiry type").selectOption("Recruitment follow-up");
    assert(await form.getByRole("button",{name:"Replace inquiry template"}).isEnabled());
    assert.equal(await form.getByLabel("Message").inputValue(),"Synthetic technical interview request.");
    report.interactions++;
    const selectHeight=await form.getByLabel("Inquiry type").evaluate(el=>el.getBoundingClientRect().height);
    assert(selectHeight>=43.9,name+" select touch target "+selectHeight);
    const axe=await new AxeBuilder({page:p}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
    assert.deepEqual(axe.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),[],name+" "+theme);report.scans++;
    if(name==="Chromium"){for(const width of [390,1440]){await p.setViewportSize({width,height:900});await p.evaluate(()=>scrollTo(0,0));const file=out+"/"+theme+"-"+width+"-resume.png";await p.screenshot({path:file,fullPage:true,animations:"disabled"});report.screenshots.push(file);}}
   }
   assert.deepEqual(errors,[]);report.engines.push(name);console.log(name+" passed");
  }finally{await b.close()}
 }
 const html=await(await fetch(origin+"/resume")).text();
 assert(html.includes(("https://"+(process.env.VERCEL_PROJECT_PRODUCTION_URL||"kevinmenuja-portfolio.vercel.app"))+"/resume"));assert(html.includes(("https://"+(process.env.VERCEL_PROJECT_PRODUCTION_URL||"kevinmenuja-portfolio.vercel.app"))+"/images/recruitment-og.png"));
 assert(!html.includes('content="noindex'));
 const xml=await(await fetch(origin+"/sitemap.xml")).text();assert(xml.includes(("https://"+(process.env.VERCEL_PROJECT_PRODUCTION_URL||"kevinmenuja-portfolio.vercel.app"))+"/resume"));assert.equal((xml.match(/<loc>/g)||[]).length,32);
 console.log(JSON.stringify(report));
}finally{await writeFile(out+"/browser-verification.json",JSON.stringify(report,null,2))}
