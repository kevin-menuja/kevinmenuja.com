import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import {articles,featuredArticles,readingMinutes} from "../app/insights-data.ts";
import {examples} from "../app/insights-examples.ts";
import {projects,projectRepository} from "../app/projects.ts";
test("ten unique articles, four featured, complete diagrams and code",()=>{
 assert.equal(articles.length,10);assert.equal(featuredArticles.length,4);assert.equal(new Set(articles.map(a=>a.slug)).size,10);
 for(const a of articles){assert.match(a.slug,/^[a-z0-9-]+$/);assert(a.sections.length===4);assert(a.sections.every(s=>s.paragraphs.length&&s.paragraphs.every(p=>p.length>70)));assert(examples[a.slug]?.code);assert.equal(examples[a.slug].steps.length,4);assert(readingMinutes(a)>0);assert(projects.some(p=>p.slug===a.project));if(!projectRepository(projects.find(p=>p.slug===a.project)))assert.equal(a.source,"");}
});
const run=(slug,name,args)=>vm.runInNewContext(examples[slug].code+"\n"+name+"(...args)",{args},{timeout:100});
test("tenant example denies cross-tenant, missing grants and inactive account",()=>{
 const scope={active:true,organizationId:"A",outletIds:["1"],permissions:["read"]},outlet={organizationId:"A",id:"1"};
 assert.equal(run("multi-tenant-saas-boundaries","canAccess",[scope,outlet,"read"]),true);
 for(const [s,o,action] of [[scope,{...outlet,organizationId:"B"},"read"],[scope,{...outlet,id:"2"},"read"],[scope,outlet,"write"],[{...scope,active:false},outlet,"read"]])assert.equal(run("multi-tenant-saas-boundaries","canAccess",[s,o,action]),false);
});
test("role example denies revoked, archived and unrelated resources",()=>{
 const session={active:true,permissions:["project:update"],workspaceId:"A"},project={workspaceId:"A",archived:false};
 assert.equal(run("secure-role-based-access","canUpdateProject",[session,project]),true);
 for(const [s,p] of [[{...session,active:false},project],[{...session,permissions:[]},project],[session,{...project,workspaceId:"B"}],[session,{...project,archived:true}]])assert.equal(run("secure-role-based-access","canUpdateProject",[s,p]),false);
});
test("retrieval snippet rejects invented and repeated passage IDs",()=>{
 const c=[{id:"A",text:"Approved"}];assert.equal(run("grounded-retrieval-assistants","resolveEvidence",[["A"],c])[0].text,"Approved");
 for(const ids of [["B"],["A","A"],"A",["A","A","A","A"]])assert.equal(run("grounded-retrieval-assistants","resolveEvidence",[ids,c]),null);
});
test("approval snippet cannot transition a finalized request",()=>{
 for(const state of ["approved","rejected","idle"])assert.equal(run("approval-gated-ai-workflows","decide",[state,"approve"]),state);
 assert.equal(run("approval-gated-ai-workflows","decide",["pending","approve"]),"approved");assert.equal(run("approval-gated-ai-workflows","decide",["pending","reject"]),"rejected");assert.equal(run("approval-gated-ai-workflows","decide",["pending","unknown"]),"pending");
});
test("restore example refuses production targets and invalid manifests",()=>{
 const m={schemaVersion:1,checksumVerified:true},t={isolated:true,production:false,schemaVersion:1};assert.equal(run("backup-restore-acceptance","mayRehearse",[m,t]),true);
 for(const [manifest,target] of [[m,{...t,production:true}],[m,{...t,isolated:false}],[m,{...t,schemaVersion:2}],[{...m,checksumVerified:false},t]])assert.equal(run("backup-restore-acceptance","mayRehearse",[manifest,target]),false);
});
