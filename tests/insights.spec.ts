import {test,expect} from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import {articles} from "../app/insights-data";
import {projects,projectRepository} from "../app/projects";
test("publication search and category filters combine and reset",async({page})=>{
 await page.goto("/insights");await expect(page.getByRole("status")).toHaveText("10 of 10 articles");
 const filters=page.getByRole("group",{name:"Article categories"});
 await filters.getByRole("button",{name:/Applied AI learning/}).click();await expect(page.locator(".publication-card")).toHaveCount(3);
 await page.getByLabel("Search technical insights").fill("approval");await expect(page.locator(".publication-card")).toHaveCount(1);
 await page.getByLabel("Search technical insights").fill("zzzznothing");await expect(page.getByRole("heading",{name:"No matching articles"})).toBeVisible();
 await page.getByRole("button",{name:"Clear filters"}).click();await expect(page.locator(".publication-card")).toHaveCount(10);
});
test("all articles have code diagrams metadata and valid project boundaries",async({page,request})=>{
 for(const a of articles){
  const res=await page.goto("/insights/"+a.slug);expect(res?.status()).toBe(200);
  await expect(page.locator("h1")).toHaveText(a.title);await expect(page.locator(".insight-section")).toHaveCount(4);
  await expect(page.locator(".insight-diagram li")).toHaveCount(4);await expect(page.locator(".insight-code pre code")).not.toBeEmpty();
  const data=JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);expect(data["@type"]).toBe("TechArticle");expect(data.headline).toBe(a.title);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href",new RegExp("/insights/"+a.slug+"$"));
  const p=projects.find(p=>p.slug===a.project)!;const source=page.getByRole("link",{name:"Source documentation"});
  if(projectRepository(p)&&a.source){await expect(source).toHaveAttribute("href",/github\.com\/kevin-menuja\/.+\/blob\/[a-f0-9]{40}\//);await expect(source).toHaveAttribute("target","_blank");}else await expect(source).toHaveCount(0);
  expect((await request.get("/projects/"+a.project)).status()).toBe(200);
  await page.locator(".insight-toc a").last().click();await expect(page).toHaveURL(/#section-4$/);
  await expect(page.locator(".insight-related>a")).toHaveCount(3);
 }
});
test("article navigation links and code overflow at 320px",async({page})=>{
 await page.setViewportSize({width:320,height:900});await page.goto("/insights/multi-tenant-saas-boundaries");
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.getByRole("navigation",{name:"Previous and next articles"}).getByRole("link",{name:/Next article/}).click();
 await expect(page).toHaveURL(/secure-role-based-access$/);
 await page.getByRole("navigation",{name:"Previous and next articles"}).getByRole("link",{name:/Previous article/}).click();
 await expect(page).toHaveURL(/multi-tenant-saas-boundaries$/);
});
test("publication and article accessibility in both themes",async({page})=>{
 await page.setViewportSize({width:390,height:844});
 for(const route of ["/insights","/insights/multi-tenant-saas-boundaries"]){
  await page.goto(route);
  for(const theme of ["dark","light"]){await page.evaluate(t=>{document.documentElement.dataset.theme=t;localStorage.setItem("km-theme",t);},theme);
   const scan=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();expect(scan.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),route+" "+theme).toEqual([]);
  }
 }
});
