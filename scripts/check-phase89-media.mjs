import {chromium,firefox,webkit,devices} from "playwright";
import {mkdir,writeFile} from "node:fs/promises";
import assert from "node:assert/strict";
import {featuredProjects} from "../app/projects.ts";
const origin=process.env.PORTFOLIO_TEST_ORIGIN||"http://127.0.0.1:43896",out="artifacts/phase8.9";
const report={profiles:[],playback:[],routes:0,anchors:0};
await mkdir(out+"/media",{recursive:true});
try{
 for(const [name,type,options] of [
  ["Chromium desktop",chromium,{viewport:{width:1440,height:900}}],
  ["Firefox desktop",firefox,{viewport:{width:1440,height:900}}],
  ["WebKit desktop",webkit,{viewport:{width:1440,height:900}}],
  ["WebKit iPhone emulation",webkit,devices["iPhone 13"]],
  ["WebKit iPad emulation",webkit,devices["iPad (gen 7)"]],
  ["Chromium Android emulation",chromium,devices["Pixel 7"]]
 ]){
  if(process.env.PHASE89_PROFILE_FILTER&&!name.includes(process.env.PHASE89_PROFILE_FILTER))continue;
  const b=await type.launch();
  try{
   const ctx=await b.newContext({...options,reducedMotion:"no-preference"});
   const page=await ctx.newPage(),errors=[];
   page.on("pageerror",e=>errors.push(e.message));
   for(const p of featuredProjects){
    const requested=[];const track=r=>{if(r.url().includes("/media/phase8/"))requested.push(r.url());};
    page.on("request",track);
    assert.equal((await page.goto(origin+"/projects/"+p.slug)).status(),200);
    assert(!(await page.locator(".flagship-video video").isVisible()));
    assert.deepEqual(requested,[],"unexpected initial video request");
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+" overflow "+p.slug);
    await page.locator('.flagship-jumps a[href="#demo-title"]').click();
    await page.locator(".flagship-video summary").click();
    const v=page.locator(".flagship-video video");await v.waitFor({timeout:10000});
    let playback;
    try{
     playback=await v.evaluate(async el=>{
      el.muted=true;await Promise.race([el.play(),new Promise((_,reject)=>setTimeout(()=>reject(new Error("play timeout")),8000))]);
      await new Promise(r=>setTimeout(r,350));
      return {ok:el.currentTime>0&&!el.paused,src:el.currentSrc,duration:el.duration,ready:el.readyState,mp4:el.canPlayType("video/mp4"),webm:el.canPlayType("video/webm")};
     });
    }catch(e){playback={ok:false,error:String(e).slice(0,300)};}
    report.playback.push({profile:name,slug:p.slug,...playback});
    if(playback.ok&&p.slug==="tavriq-pos")await v.screenshot({path:out+"/media/"+name.replaceAll(" ","-")+".png"});
    await v.evaluate(el=>el.pause());
    await page.locator(".flagship-video summary").click();await v.waitFor({state:"hidden"});
    page.off("request",track);
    // Verify section anchors reveal actual content with deferred layout.
    await page.locator('.flagship-jumps a[href="#verification-title"]').click();
    await page.locator("#verification-title").scrollIntoViewIfNeeded();
    assert(await page.locator("#verification-title").isVisible());
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    report.anchors++;report.routes++;
   }
   assert.deepEqual(errors,[],name+" page errors");
   report.profiles.push(name);
   console.log(name,report.playback.filter(p=>p.profile===name).map(p=>[p.slug,p.ok,p.src?.split(".").pop()??p.error]));
  }finally{await b.close();}
 }
}finally{await writeFile(out+"/media-"+(process.env.PHASE89_PROFILE_FILTER||"final").replaceAll(" ","-")+"-results.json",JSON.stringify(report,null,2));}
console.log("media summary",JSON.stringify({routes:report.routes,anchors:report.anchors,played:report.playback.filter(p=>p.ok).length,total:report.playback.length,profiles:report.profiles}));
