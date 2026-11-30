import {test,expect} from "@playwright/test";
test("health is minimal, uncached and protected by global headers",async({request})=>{
 const r=await request.get("/api/health");expect(r.status()).toBe(200);expect(await r.json()).toEqual({status:"ok"});expect(r.headers()["cache-control"]).toContain("no-store");
 expect(r.headers()["x-content-type-options"]).toBe("nosniff");expect(r.headers()["x-frame-options"]).toBe("DENY");expect(r.headers()["content-security-policy"]).toContain("script-src-attr 'none'");
});
test("retired assistant has no public page or API and sets no admission cookie",async({request,page})=>{
 await page.goto("/");
 await expect(page.getByRole("group",{name:"Portfolio at a glance",exact:true})).toBeVisible();
 await expect(page.locator('a[href="/assistant"]')).toHaveCount(0);
 const removed=await page.goto("/assistant");
 expect(removed?.status()).toBe(404);
 for(const method of ["GET","POST"]){
  const r=await request.fetch("/api/assistant",{method});
  expect(r.status()).toBe(404);
  expect(r.headers()["set-cookie"]||"").not.toContain("km-assistant-visitor");
  expect(r.headers()["x-frame-options"]).toBe("DENY");
 }
 const sitemap=await request.get("/sitemap.xml");
 expect(await sitemap.text()).not.toContain("/assistant</loc>");
 await page.goto("/privacy");
 await expect(page.getByRole("heading",{name:"Portfolio assistant",exact:true})).toHaveCount(0);
});
