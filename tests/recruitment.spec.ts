import {test,expect} from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import {featuredProjects,projectRepository} from "../app/projects";
import cv from "../app/resume-data.json";
import siteConfig from "../app/site-config.json";

test("recruitment evidence matches flagship order and public-source boundaries",async({page,request})=>{
 await page.goto("/resume");
 const cards=page.locator("#selected-work article");
 await expect(cards.locator("h3")).toHaveText(featuredProjects.map(p=>p.name));
 for(const [i,p] of featuredProjects.entries()){
  await expect(cards.nth(i).getByRole("link",{name:"Case study"})).toHaveAttribute("href","/projects/"+p.slug);
  const repo=projectRepository(p);const link=cards.nth(i).getByRole("link",{name:"Source code"});
  if(repo){await expect(link).toHaveAttribute("href",repo);await expect(link).toHaveAttribute("target","_blank");await expect(link).toHaveAttribute("rel","noopener noreferrer");}
  else await expect(link).toHaveCount(0);
 }
 for(const link of await page.locator(".recruiter-evidence a").all()){
  expect((await request.get((await link.getAttribute("href"))!)).status()).toBe(200);
 }
 await page.getByRole("navigation",{name:"Recruitment sections"}).getByRole("link",{name:"Competencies"}).click();
 await expect(page).toHaveURL(/#competencies$/);
 await expect(page.locator("#competencies")).toBeVisible();
});
test("both CV downloads and social preview metadata are served",async({page,request})=>{
 await page.goto("/resume");
 const txt=await request.get("/downloads/Kevin-Menuja-CV.txt");
 expect(txt.status()).toBe(200);expect(txt.headers()["content-type"]).toContain("text/plain");
 const content=await txt.text();for(const p of cv.projects){expect(content).toContain(p.name);expect(content).toContain(siteConfig.publicOrigin+"/projects/"+p.slug);}
 expect(content).toContain("Developing expertise");expect(content).toContain("Completed five-person academic group project");
 const promise=page.waitForEvent("download");await page.getByRole("link",{name:"Plain text CV"}).click();expect((await promise).suggestedFilename()).toBe("Kevin-Menuja-CV.txt");
 await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content",/\/images\/recruitment-og\.png$/);
 const og=await request.get("/images/recruitment-og.png");expect(og.status()).toBe(200);expect(og.headers()["content-type"]).toContain("image/png");
});
test("interview inquiry template preserves edits and copies without sending",async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async(text:string)=>{(window as typeof window & {copiedDraft?:string}).copiedDraft=text;}}});});
 await page.goto("/resume#recruitment-contact");
 const form=page.locator(".contact-composer");
 await form.getByLabel("Inquiry type").selectOption("Interview availability");
 await form.getByRole("button",{name:"Insert inquiry template"}).click();
 await expect(form.getByLabel("Message")).toHaveValue(/including time zone/);
 await form.getByLabel("Message").fill("Synthetic interview invitation: Monday at 10:00 UTC.");
 await form.getByLabel("Inquiry type").selectOption("Recruitment follow-up");
 await expect(form.getByRole("button",{name:"Replace inquiry template"})).toBeEnabled();
 await expect(form.getByLabel("Message")).toHaveValue("Synthetic interview invitation: Monday at 10:00 UTC.");
 await form.getByLabel("Inquiry type").selectOption("Interview availability");
 await form.getByLabel("Your name").fill("Demo Recruiter");await form.getByLabel("Email address").fill("recruiter@example.test");
 const network:string[]=[];page.on("request",r=>{if(["fetch","xhr"].includes(r.resourceType()))network.push(r.url());});
 await form.getByRole("button",{name:"Copy draft"}).click();
 await expect(form.getByRole("status")).toContainText("Draft copied");
 const draft=await page.evaluate(()=>(window as typeof window & {copiedDraft?:string}).copiedDraft);
 expect(draft).toContain("Subject: Interview availability");expect(draft).toContain("Monday at 10:00 UTC");expect(network).toEqual([]);
});
test("recruiter page dark/light accessibility at mobile and desktop",async({page})=>{
 await page.goto("/resume");
 for(const theme of ["dark","light"]){
  await page.evaluate(t=>{document.documentElement.dataset.theme=t;localStorage.setItem("km-theme",t);},theme);
  for(const width of [320,390,768,1440]){
   await page.setViewportSize({width,height:900});
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   if(width===390||width===1440){const a=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();expect(a.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);}
  }
 }
});

test("career-only contact options and published CV exclude commercial solicitation",async({page,request})=>{
 for(const route of ["/#contact","/resume#recruitment-contact"]){
  await page.goto(route);
  const form=page.locator(".contact-composer");
  await expect(form.getByLabel("Inquiry type").locator("option")).toHaveText(["Remote engineering opportunity","Interview availability","Recruitment follow-up"]);
  await expect(form).toContainText("For employment and interview inquiries only");
 }
 const cv=await request.get("/downloads/Kevin-Menuja-CV.txt");
 expect(cv.ok()).toBeTruthy();
 const content=await cv.text();
 expect(content).toContain("Open to international remote software engineering employment and technical interviews.");
 expect(content).toContain("Technology entrepreneurship and freelance development");
 expect(content).not.toMatch(/freelance development and technical collaborations/i);
});
