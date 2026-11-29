import {test,expect} from "@playwright/test";
import {githubSnapshot} from "../app/github/catalog";
import {projects,projectRepository} from "../app/projects";
import AxeBuilder from "@axe-core/playwright";
test("public repository activity uses reviewed cache and preserves project catalog",async({page})=>{
 const externalRequests:string[]=[];page.on("request",r=>{if(r.url().includes("api.github.com"))externalRequests.push(r.url());});
 await page.goto("/work");
 const section=page.locator(".github-evidence");
 await expect(section).toContainText("Cached snapshot, not live data");
 await section.locator("summary").click();
 const approved=projects.filter(p=>projectRepository(p));
 await expect(section.locator(".github-inventory-grid article")).toHaveCount(approved.length);
 for(const p of approved)await expect(section.getByRole("link",{name:p.name,exact:true})).toHaveAttribute("href",projectRepository(p)!);
 for(const p of projects.filter(p=>!projectRepository(p)))await expect(section.getByRole("link",{name:p.name,exact:true})).toHaveCount(0);
 await expect(section).toContainText("Project status:");
 expect(externalRequests).toEqual([]);
});
test("case study metadata and release status are not a deployment claim",async({page})=>{
 await page.goto("/projects/startek-print-hub-pos");
 const section=page.locator(".github-evidence");const repo=githubSnapshot.repositories.find(r=>r.name==="startek-print-hub-pos")!;
 await expect(section).toContainText(repo.pushedAt.slice(0,10));await expect(section).toContainText(repo.release?.tag??"None reported");
 await expect(section).toContainText("do not establish deployment");
 for(const slug of ["tavriq-pos","startek-nexus","opspilot-ai"]){await page.goto("/projects/"+slug);await expect(page.locator(".github-evidence")).toHaveCount(0);await expect(page.getByRole("link",{name:"View repository"})).toHaveCount(0);}
});
test("expanded repository inventory mobile layout and accessibility",async({page})=>{
 await page.setViewportSize({width:320,height:900});await page.goto("/work");
 await page.locator(".github-inventory summary").click();
 for(const theme of ["dark","light"]){await page.evaluate(t=>{document.documentElement.dataset.theme=t;localStorage.setItem("km-theme",t)},theme);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);const a=await new AxeBuilder({page}).include(".github-evidence").withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();expect(a.violations.map(v=>v.id)).toEqual([]);}
});
