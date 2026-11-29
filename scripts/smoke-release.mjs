import assert from "node:assert/strict";
const raw=process.env.PORTFOLIO_TEST_ORIGIN||"http://127.0.0.1:43871";
const origin=new URL(raw);
assert.equal(origin.href,origin.origin+"/");
assert(origin.protocol==="https:"||["127.0.0.1","localhost","[::1]"].includes(origin.hostname),"HTTPS required outside loopback");
const preview=process.env.SMOKE_MODE==="preview";
const get=path=>fetch(origin.origin+path,{redirect:"manual",signal:AbortSignal.timeout(10000)});
for(const route of ["/","/work","/resume","/assistant","/lab","/insights","/privacy","/projects/tavriq-pos"]){
 const r=await get(route);assert.equal(r.status,200,route);const html=await r.text();
 assert.equal(r.headers.get("x-content-type-options"),"nosniff",route);assert.equal(r.headers.get("x-frame-options"),"DENY",route);
 const csp=r.headers.get("content-security-policy")||"";assert(csp.includes("script-src-attr 'none'")&&csp.includes("frame-ancestors 'none'"),route);
 assert.equal(/<meta[^>]*name="robots"[^>]*content="[^"]*noindex/.test(html),preview,route+" index policy");
 console.log("PASS",route);
}
const health=await get("/api/health");assert.equal(health.status,200);assert.deepEqual(await health.json(),{status:"ok"});assert.match(health.headers.get("cache-control")||"",/no-store/);
assert.equal((await get("/nonexistent-release-smoke")).status,404);
for(const path of ["/downloads/Kevin-Menuja-CV.pdf","/downloads/Kevin-Menuja-CV.txt","/images/kevin.webp"]){const r=await get(path);assert.equal(r.status,200,path);await r.arrayBuffer();}
const sitemap=await get("/sitemap.xml");assert.equal(sitemap.status,200);assert.equal(((await sitemap.text()).match(/<loc>/g)||[]).length,preview?0:33);
const assistant=await fetch(origin.origin+"/api/assistant",{method:"POST",headers:{Origin:origin.origin,"Content-Type":"application/json"},body:JSON.stringify({question:"What is Tavriq POS?",ai:false}),redirect:"manual",signal:AbortSignal.timeout(15000)});
assert.match(assistant.headers.get("cache-control")||"",/no-store/);
assert.match(assistant.headers.get("x-request-id")||"",/^[0-9a-f-]{36}$/);
if(process.env.SMOKE_EXPECT_ASSISTANT_UNAVAILABLE==="1"){assert.equal(assistant.status,503);assert.equal(assistant.headers.get("retry-after"),"30");}
else{assert.equal(assistant.status,200);const events=(await assistant.text()).trim().split("\n").map(JSON.parse);assert(events.some(e=>e.type==="source"&&e.source.id==="tavriq-pos"));assert.equal(events.at(-1).type,"done");}
console.log("PASS health, error recovery, assets, sitemap, assistant (no paid calls)");
