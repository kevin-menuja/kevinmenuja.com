import {chromium} from "playwright";
import {readFile} from "node:fs/promises";
const {publicOrigin}=JSON.parse(await readFile(new URL("../app/site-config.json",import.meta.url),"utf8"));
const cv=JSON.parse(await readFile(new URL("../app/resume-data.json",import.meta.url),"utf8"));
const escape=s=>s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
const font=(await readFile(new URL("../app/fonts/manrope.woff2",import.meta.url))).toString("base64");
const browser=await chromium.launch();
try{
 const page=await browser.newPage({viewport:{width:1200,height:630},deviceScaleFactor:1});
 await page.setContent('<!doctype html><html lang="en"><meta charset="utf-8"><style>@font-face{font-family:Manrope;src:url(data:font/woff2;base64,'+font+');font-weight:200 800}*{box-sizing:border-box}body{margin:0;background:#0b0d10;color:#f5f7fa;font:500 24px Manrope,Arial,sans-serif}main{margin:42px;height:546px;border:1px solid #343b36;border-radius:24px;padding:44px;background:radial-gradient(ellipse at 90% 10%,#24332a,#14181c 60%,#101216)}.top{display:flex;align-items:center;gap:16px;color:#cfe8b0;font-size:17px;letter-spacing:3px}.mark{border:1px solid #52634e;border-radius:12px;padding:10px 14px;font-size:27px;letter-spacing:-2px;font-weight:800}h1{font-size:86px;letter-spacing:-5px;margin:24px 0 0;line-height:1.1}h2{font-size:39px;letter-spacing:-1px;color:#cfe8b0;margin:12px 0 20px}p{color:#a7b0b8;font-size:25px;margin:0;max-width:900px}footer{border-top:1px solid #343b36;padding-top:20px;margin-top:38px;display:flex;justify-content:space-between;color:#cfe8b0;font-size:19px}</style><main><div class="top"><span class="mark">KM.</span> RECRUITMENT / PORTFOLIO</div><h1>'+escape(cv.name)+'</h1><h2>'+escape(cv.title)+'</h2><p>Full-stack engineering · Business software · Applied AI foundations</p><footer><span>Open to remote engineering discussions</span><span>'+escape(new URL(publicOrigin).host+"/resume")+'</span></footer></main></html>');
 await page.evaluate(()=>document.fonts.ready);
 const fits=await page.evaluate(()=>{const f=document.querySelector("footer"),r=f.getBoundingClientRect();return document.documentElement.scrollWidth<=1200&&r.bottom<=630&&Array.from(f.children).every(e=>{const x=e.getBoundingClientRect();return x.left>=r.left&&x.right<=r.right+1;});});if(!fits)throw Error("Recruitment card overflow");
 await page.screenshot({path:new URL("../public/images/recruitment-og.png",import.meta.url).pathname});
 console.log("Generated 1200 × 630 static recruitment sharing card");
}finally{await browser.close()}
