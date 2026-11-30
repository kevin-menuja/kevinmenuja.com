import {chromium,firefox,webkit} from "playwright";
import {spawn} from "node:child_process";
import assert from "node:assert/strict";
const url="http://127.0.0.1:43876";
const proc=spawn(process.execPath,["node_modules/next/dist/bin/next","start","-p","43876","-H","127.0.0.1"],{stdio:"ignore"});
try{
 let ready=false;
 for(let i=0;i<50;i++){try{if((await fetch(url)).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,200));}
 assert(ready);
 for(const [name,type] of [["Chromium",chromium],["Firefox",firefox],["WebKit",webkit]]){
  let browser;
  try{
   // Isolated Chromium test explicitly permits autoplay; no visitor browser setting is changed.
   browser=await type.launch({headless:true,...(name==="Chromium"?{args:["--autoplay-policy=no-user-gesture-required"]}:{})});
   const page=await browser.newPage({viewport:{width:1440,height:900}});
   await page.addInitScript(()=>localStorage.setItem("km-site-audio","off"));
   await page.goto(url);
   const audio=page.locator("#site-audio");
   // A blocked browser may not load metadata until the manual play gesture.
   await page.waitForFunction(()=>{const a=document.querySelector("#site-audio");return a&&!a.muted;},{},{timeout:10000});
   if(name==="Chromium"){
    await page.waitForFunction(()=>document.querySelector("#site-audio")?.currentTime>0,{},{timeout:10000});
    console.log("Chromium: actual audible-autoplay-permitted playback starts without click");
   }else if(await audio.evaluate(a=>a.paused)){
    await page.getByRole("button",{name:"Enable website audio"}).click();
   }
   await page.waitForFunction(()=>{const a=document.querySelector("#site-audio");return a?.duration>26&&a.currentTime>0;},{},{timeout:10000});
   await audio.evaluate(a=>{a.currentTime=a.duration-.3;});
   await page.waitForFunction(()=>{const a=document.querySelector("#site-audio");return a?.src.endsWith("ambient.m4a")&&a.duration>59;},{},{timeout:10000});
   await page.waitForFunction(()=>{const a=document.querySelector("#site-audio");return a?.loop&&a.currentTime>0&&!a.paused;},{},{timeout:10000});
   await audio.evaluate(a=>{a.currentTime=a.duration-.3;});
   await page.waitForFunction(()=>{const a=document.querySelector("#site-audio");return a?.currentTime<3&&!a.paused;},{},{timeout:10000});
   await page.getByRole("button",{name:"Mute website audio"}).click();
   assert(await audio.evaluate(a=>a.paused));
   if(name==="Chromium"){
    await page.reload();
    await page.waitForFunction(()=>{const a=document.querySelector("#site-audio");return a?.src.endsWith("ambient.m4a")&&!a.paused&&!a.muted&&a.currentTime>0;},{},{timeout:10000});
    console.log("Chromium: full reload resumes audible music despite previous mute");
   }
   console.log(name+": voice, transition, actual music loop, mute PASS");
   const retry=await browser.newPage({viewport:{width:390,height:844}});
   await retry.addInitScript(()=>{
    const original=HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play=function(){
     if(this.id==="site-audio"&&!this.dataset.firstAttempt){this.dataset.firstAttempt="yes";return Promise.reject(new DOMException("Autoplay blocked","NotAllowedError"));}
     return original.call(this);
    };
   });
   await retry.goto(url);
   const invite=retry.getByRole("region",{name:"Website audio invitation"});
   await invite.getByText("Sound may start on your first click or tap.",{exact:false}).waitFor();
   await retry.locator("h1").click();
   await retry.waitForFunction(()=>{const a=document.querySelector("#site-audio");return a?.currentTime>0&&!a.paused&&!a.muted;},{},{timeout:10000});
   await invite.waitFor({state:"hidden"});
   await retry.getByRole("button",{name:"Mute website audio"}).click();
   await retry.locator("h1").click();
   assert(await retry.locator("#site-audio").evaluate(a=>a.paused));
   await retry.reload();
   await invite.getByRole("button",{name:"Continue without sound"}).click();
   await retry.locator("h1").click();
   assert(await retry.locator("#site-audio").evaluate(a=>a.paused));
   await retry.close();
   console.log(name+": simulated initial block, actual click playback, opt-out PASS");

  }finally{await browser?.close();}
 }
}finally{proc.kill("SIGTERM");}
