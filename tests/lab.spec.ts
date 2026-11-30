import {test,expect} from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("lab navigation and architecture model selection",async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 await page.goto("/");
 await page.locator(".navlinks").getByRole("link",{name:"Lab",exact:true}).click();
 await expect(page).toHaveURL(/\/lab$/);
 await expect(page.getByRole("heading",{name:"Engineering lab.",exact:true})).toBeVisible();
 const section=page.locator("#architecture");
 await section.getByRole("button",{name:"Retrieval pipeline",exact:true}).click();
 await section.getByRole("button",{name:/Grounded response/}).click();
 await expect(section.locator(".lab-result")).toContainText("not invented claims");
 await section.getByRole("button",{name:"Approval workflow",exact:true}).click();
 await expect(section.locator(".lab-result")).toContainText("Collect a bounded request");
 await expect(section.getByRole("button",{name:"Approval workflow",exact:true})).toHaveAttribute("aria-pressed","true");
});
test("retrieval ranking, sources, abstention and input boundary",async({page})=>{
 await page.goto("/lab");
 const s=page.locator("#retrieval");
 await s.getByRole("button",{name:"Retrieve evidence"}).click();
 await expect(s.locator(".lab-sources li").first()).toContainText("KB-02");
 await expect(s.getByRole("status")).toContainText("Grounded extract");
 await s.getByRole("button",{name:"Try backup question"}).click();
 await s.getByRole("button",{name:"Retrieve evidence"}).click();
 await expect(s.locator(".lab-sources li").first()).toContainText("KB-05");
 await s.getByLabel("Question").fill("quasar nebula xylophone");
 await s.getByRole("button",{name:"Retrieve evidence"}).click();
 await expect(s.getByRole("status")).toContainText("abstains");
 await s.getByLabel("Question").fill("the and");
 await s.getByRole("button",{name:"Retrieve evidence"}).click();
 await expect(s.getByRole("status")).toContainText("meaningful term");
 await s.getByText("Inspect synthetic knowledge base").click();
 await expect(s.locator(".lab-corpus li")).toHaveCount(5);
});
test("approval workflow rejects, approves once, resets",async({page})=>{
 await page.goto("/lab");const s=page.locator("#workflow");
 await expect(s.getByRole("button",{name:"Approve",exact:true})).toBeDisabled();
 await s.getByRole("button",{name:"Request resolution"}).click();
 await expect(s.locator(".lab-metrics")).toContainText("pending");
 await s.getByRole("button",{name:"Reject",exact:true}).click();
 await expect(s.locator(".lab-metrics")).toContainText("open");
 await expect(s.locator(".lab-metrics")).toContainText("rejected");
 await s.getByRole("button",{name:"Reset"}).click();
 await s.getByRole("button",{name:"Request resolution"}).click();
 await s.getByRole("button",{name:"Approve",exact:true}).click();
 await expect(s.locator(".lab-metrics")).toContainText("resolved");
 await expect(s.locator(".lab-events li")).toHaveCount(4);
 await expect(s.getByRole("button",{name:"Approve",exact:true})).toBeDisabled();
 await page.reload();await expect(s.locator(".lab-metrics")).toContainText("idle");
});
test("local API response codes, unsafe markup and no requests",async({page})=>{
 await page.goto("/lab");const s=page.locator("#api");
 const requests:string[]=[];page.on("request",r=>{if(r.resourceType()==="fetch"||r.resourceType()==="xhr")requests.push(r.url());});
 await s.getByRole("button",{name:"Run local request"}).click();await expect(s.getByRole("status")).toContainText("201 Created");
 await s.getByRole("button",{name:"Invalid fields"}).click();await s.getByRole("button",{name:"Run local request"}).click();await expect(s.getByRole("status")).toContainText("422");
 await s.getByRole("button",{name:"Unexpected role"}).click();await s.getByRole("button",{name:"Run local request"}).click();await expect(s.getByRole("status")).toContainText("Unknown fields");
 await s.getByLabel("JSON request body").fill("{");await s.getByRole("button",{name:"Run local request"}).click();await expect(s.getByRole("status")).toContainText("400");
 const payload=JSON.stringify({title:"<img src=x onerror=alert(1)>",priority:"normal",quantity:1});
 await s.getByLabel("JSON request body").fill(payload);await s.getByRole("button",{name:"Run local request"}).click();await expect(s.getByRole("status")).toContainText("<img src=x onerror=alert(1)>");await expect(s.locator(".lab-result img")).toHaveCount(0);
 await s.getByLabel("Method").selectOption("GET");await s.getByRole("button",{name:"Run local request"}).click();await expect(s.getByRole("status")).toContainText("200 OK");
 expect(requests).toEqual([]);
});
test("lab responsive layout and both themes accessibility",async({page})=>{
 await page.goto("/lab");
 for(const width of [320,390,768,1024,1280,1440,1920]){
  await page.setViewportSize({width,height:900});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),String(width)).toBe(true);
 }
 for(const theme of ["dark","light"]){
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(t=>{document.documentElement.dataset.theme=t;localStorage.setItem("km-theme",t);},theme);
  const scan=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
  expect(scan.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),theme).toEqual([]);
 }
});
