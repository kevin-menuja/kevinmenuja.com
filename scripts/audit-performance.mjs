import {spawnSync} from "node:child_process";
import {mkdirSync,readFileSync,writeFileSync} from "node:fs";
import {join} from "node:path";
const cli=process.env.LIGHTHOUSE_CLI;
if(!cli)throw Error("Set LIGHTHOUSE_CLI to the installed Lighthouse cli/index.js");
const origin=process.env.PORTFOLIO_TEST_ORIGIN||"http://127.0.0.1:43897";
const out=process.env.LIGHTHOUSE_OUTPUT||"artifacts/phase89-final";
mkdirSync(out,{recursive:true});
const routes=[["home","/"],["work","/work"],["flagship","/projects/tavriq-pos"],["lab","/lab"],["resume","/resume"],["assistant","/assistant"],["insights","/insights"],["article","/insights/multi-tenant-saas-boundaries"],["public-case","/projects/startek-print-hub-pos"]];
const selected=process.env.LIGHTHOUSE_ROUTES?.split(",");
const auditRoutes=selected?routes.filter(([name])=>selected.includes(name)):routes;
if(!auditRoutes.length||selected?.some(name=>!routes.some(r=>r[0]===name)))throw Error("Unknown Lighthouse route");
const settings={tablet:["--screenEmulation.width=768","--screenEmulation.height=1024","--screenEmulation.deviceScaleFactor=2","--screenEmulation.mobile=true"],mobile:[],desktop:["--preset=desktop"]};
const result=[];
const modes=process.env.LIGHTHOUSE_MODES?.split(",")||["tablet","mobile","desktop"];
const runs=Number(process.env.LIGHTHOUSE_RUNS||2);
for(const mode of modes){
 for(let sample=1;sample<=runs;sample++){
  for(const [name,route] of auditRoutes){
   const file=join(out,`lighthouse-${name}-${mode}-${sample}.json`);
   const run=spawnSync(process.execPath,[cli,origin+route,"--quiet","--chrome-flags=--headless --no-first-run","--output=json","--output-path="+file,"--only-categories=performance,accessibility,best-practices,seo",...settings[mode]],{stdio:"inherit"});
   if(run.status!==0)throw Error("Audit failed: "+file);
   const r=JSON.parse(readFileSync(file,"utf8"));
   const row={name,mode,sample,performance:Math.round(r.categories.performance.score*100),seo:Math.round(r.categories.seo.score*100),accessibility:Math.round(r.categories.accessibility.score*100),bestPractices:Math.round(r.categories["best-practices"].score*100),lcp:r.audits["largest-contentful-paint"].numericValue,tbt:r.audits["total-blocking-time"].numericValue,cls:r.audits["cumulative-layout-shift"].numericValue,htmlBytes:r.audits["network-requests"].details.items.find(x=>x.resourceType==="Document")?.resourceSize};
   result.push(row);console.log(JSON.stringify(row));writeFileSync(join(out,"scores.json"),JSON.stringify(result,null,2));
  }
 }
}
