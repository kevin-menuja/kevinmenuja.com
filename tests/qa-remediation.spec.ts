import {test,expect} from "@playwright/test";

test("landscape navigation fits viewport and final link is reachable",async({page})=>{
 await page.setViewportSize({width:844,height:390});await page.goto("/");
 await page.getByRole("button",{name:"Open navigation menu"}).click();
 const menu=page.locator("#mobile-nav");await expect(menu).toBeVisible();
 const bounds=await menu.boundingBox();expect(bounds!.y+bounds!.height).toBeLessThanOrEqual(390);
 const contact=menu.getByRole("link",{name:"Contact",exact:true});
 await contact.scrollIntoViewIfNeeded();await expect(contact).toBeInViewport();
 await contact.click();await expect(page).toHaveURL(/#contact$/);
});
test("all five recorded walkthroughs pause on collapse",async({page})=>{
 for(const slug of ["tavriq-pos","startek-nexus","startek-print-hub-pos","serviceops-group-project","opspilot-ai"]){
  await page.goto("/projects/"+slug);const summary=page.locator(".flagship-video summary");
  await summary.click();const video=page.locator(".flagship-video video");
  await video.evaluate((v:HTMLVideoElement)=>{v.muted=true;return v.play()});
  await expect.poll(()=>video.evaluate((v:HTMLVideoElement)=>v.paused)).toBe(false);
  await summary.click();await expect.poll(()=>video.evaluate((v:HTMLVideoElement)=>v.paused)).toBe(true);
  await summary.click();expect(await video.evaluate((v:HTMLVideoElement)=>v.paused)).toBe(true);
 }
});
test("work and insights preserve query on back and reload",async({page})=>{
 for(const [route,label,query,card,link] of [["/work","Search projects","PostgreSQL",".project",".project .case-link"],["/insights","Search technical insights","tenant",".publication-card",".publication-card .inline-link"]]){
  await page.goto(route);await page.getByLabel(label).fill(query);
  await expect(page).toHaveURL(/\?q=/);const count=await page.locator(card).count();expect(count).toBeGreaterThan(0);
  await Promise.all([page.waitForURL(u=>u.pathname!==route),page.locator(link).first().click()]);
  await page.goBack();await expect(page.getByLabel(label)).toHaveValue(query);await expect(page.locator(card)).toHaveCount(count);
  await page.reload();await expect(page.getByLabel(label)).toHaveValue(query);await expect(page.locator(card)).toHaveCount(count);
 }
});
test("template replacement explicitly confirms and preserves cancelled edits",async({page})=>{
 await page.goto("/resume");const f=page.locator(".contact-composer");
 await f.getByLabel("Message").fill("A synthetic edited recruiter message");
 await f.getByLabel("Inquiry type").selectOption("Recruitment follow-up");
 page.once("dialog",d=>d.dismiss());await f.getByRole("button",{name:"Replace inquiry template"}).click();
 await expect(f.getByLabel("Message")).toHaveValue("A synthetic edited recruiter message");
 page.once("dialog",d=>d.accept());await f.getByRole("button",{name:"Replace inquiry template"}).click();
 await expect(f.getByLabel("Message")).toHaveValue(/Recruitment stage/);
 await f.getByLabel("Your name").fill("QA");await f.getByLabel("Email address").fill("qa@example.test");await f.getByLabel("Message").fill("a         b");
 await f.getByRole("button",{name:"Copy draft"}).click();await expect(f.getByRole("status")).toContainText("10 non-whitespace");
});
test("branded 404 and mobile recruitment action visible before portrait",async({page})=>{
 await page.setViewportSize({width:390,height:844});const response=await page.goto("/nonexistent-qa-page");expect(response?.status()).toBe(404);
 await expect(page.getByRole("heading",{name:"This page could not be found."})).toBeVisible();
 await page.getByRole("link",{name:"Back to homepage"}).click();await expect(page).toHaveURL(/\/$/);
 const cta=page.getByRole("link",{name:"View CV",exact:true});await expect(cta).toBeInViewport();
 expect((await cta.boundingBox())!.y).toBeLessThan((await page.locator(".portrait").boundingBox())!.y);
});
test("assistant separate visitor cookies isolate quota and preserve factual retrieval",async({playwright,baseURL})=>{
 const origin=new URL(baseURL!).origin,headers={origin,"content-type":"application/json"};
 // Admission uses fixed UTC minute windows. A burst straddling the boundary
 // cannot prove exhaustion of one window. Retry only a measured rollover.
 for(let attempt=0;attempt<2;attempt++){
  const remaining=60000-Date.now()%60000;
  if(remaining<5000)await new Promise(resolve=>setTimeout(resolve,remaining+100));
  const a=await playwright.request.newContext({baseURL,extraHTTPHeaders:headers}),b=await playwright.request.newContext({baseURL,extraHTTPHeaders:headers});
  try{
   const minute=Math.floor(Date.now()/60000);
   for(let i=0;i<20;i++){const r=await a.post("/api/assistant",{data:{question:"Who is Kevin?",ai:false}});expect(r.status()).toBe(200);}
   const exhausted=await a.post("/api/assistant",{data:{question:"Who is Kevin?",ai:false}});
   if(Math.floor(Date.now()/60000)!==minute){
    expect(attempt,"Quota burst crossed two fixed-minute windows").toBe(0);
    continue;
   }
   expect(exhausted.status()).toBe(429);
   for(const [question,expected] of [["Where is Kevin based?","Sri Lanka"],["What is his email address?","kevinmenuja11@gmail.com"],["What is Tavriq's monthly subscription price?","don't have enough"]]){
    const r=await b.post("/api/assistant",{data:{question,ai:false}});expect(r.status()).toBe(200);expect(await r.text()).toContain(expected);
   }
   return;
  }finally{await a.dispose();await b.dispose();}
 }
 throw new Error("Could not verify quota in a single fixed-minute window");
});
