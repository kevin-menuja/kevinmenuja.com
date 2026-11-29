import {test,expect} from "@playwright/test";
test("health is minimal, uncached and protected by global headers",async({request})=>{
 const r=await request.get("/api/health");expect(r.status()).toBe(200);expect(await r.json()).toEqual({status:"ok"});expect(r.headers()["cache-control"]).toContain("no-store");
 expect(r.headers()["x-content-type-options"]).toBe("nosniff");expect(r.headers()["x-frame-options"]).toBe("DENY");expect(r.headers()["content-security-policy"]).toContain("script-src-attr 'none'");
});
test("assistant correlation and rejection are safe and uncached",async({request,baseURL})=>{
 const origin=new URL(baseURL!).origin;
 const r=await request.post("/api/assistant",{headers:{origin,"content-type":"application/json","content-encoding":"gzip"},data:'{}'});
 expect(r.status()).toBe(415);expect(r.headers()["x-request-id"]).toMatch(/^[0-9a-f-]{36}$/);expect(r.headers()["cache-control"]).toBe("no-store");
 const s=await request.post("/api/assistant",{headers:{origin},data:{question:"Who is Kevin?",ai:false}});
 expect(s.status()).toBe(200);expect(s.headers()["x-request-id"]).toMatch(/^[0-9a-f-]{36}$/);expect(s.headers()["x-request-id"]).not.toBe(r.headers()["x-request-id"]);
});
