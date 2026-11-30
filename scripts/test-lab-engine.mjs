import test from "node:test";
import assert from "node:assert/strict";
import {retrieve,transition,initialWorkflow,simulateRequest,requestExamples,architectures} from "../app/lab/engine.ts";
test("three architecture models have four distinct layers and an invariant",()=>{
 assert.equal(architectures.length,3);for(const model of architectures){assert.equal(new Set(model.nodes.map(n=>n.title)).size,4);assert(model.invariant.length>20);}
});
test("checkout retrieval ranks correct evidence first",()=>assert.equal(retrieve("How does checkout prevent duplicate orders?").matches[0].id,"KB-02"));
test("backup retrieval ranks correct evidence first",()=>assert.equal(retrieve("What does a restore test verify?").matches[0].id,"KB-05"));
test("retrieval abstains on unknown terms",()=>assert.deepEqual(retrieve("quasar nebula xylophone").matches,[]));
test("empty or oversized queries are rejected",()=>{assert(retrieve("the and").error);assert(retrieve("a".repeat(241)).error);});
test("retrieval scores are bounded and ordered; repeated terms do not inflate",()=>{const a=retrieve("checkout orders"),b=retrieve("checkout checkout orders");assert.deepEqual(a,b);assert(a.matches.every((m,i)=>m.score>0&&m.score<=1&&(!i||a.matches[i-1].score>=m.score)));});
test("approval cannot execute before request",()=>assert.deepEqual(transition(initialWorkflow,"approve"),initialWorkflow));
test("request stays open, approval resolves once",()=>{const pending=transition(initialWorkflow,"request");assert.equal(pending.ticket,"open");const done=transition(pending,"approve");assert.equal(done.ticket,"resolved");assert.equal(done.events.length,4);assert.deepEqual(transition(done,"approve"),done);assert.deepEqual(transition(done,"request"),done);});
test("rejection never resolves and reset clears local audit",()=>{const rejected=transition(transition(initialWorkflow,"request"),"reject");assert.equal(rejected.ticket,"open");assert.deepEqual(transition(rejected,"approve"),rejected);assert.deepEqual(transition(rejected,"reset"),initialWorkflow);});
test("GET fixture and valid POST are distinct, no persistence",()=>{const get=simulateRequest("GET",""),post=simulateRequest("POST",requestExamples.valid);assert.equal(get.status,200);assert.equal(post.status,201);assert.equal(post.body.persisted,false);assert.deepEqual(simulateRequest("GET",""),get);});
test("malformed JSON and excess payload are rejected",()=>{assert.equal(simulateRequest("POST","{").status,400);assert.equal(simulateRequest("POST","x".repeat(1001)).status,413);});
test("invalid shape, fields, and role injection rejected",()=>{for(const input of ["null","[]","42",requestExamples.invalid,requestExamples.injection,'{"title":"x","priority":"normal","quantity":1,"__proto__":{"admin":true}}'])assert.equal(simulateRequest("POST",input).status,422);});
test("numeric range, integer and type validation",()=>{for(const quantity of [0,11,1.1,"2",null])assert.equal(simulateRequest("POST",JSON.stringify({title:"x",priority:"normal",quantity})).status,422);});
test("markup stays literal and never grants additional privileges",()=>{const title='<img src=x onerror=alert(1)>';const r=simulateRequest("POST",JSON.stringify({title,priority:"high",quantity:1}));assert.equal(r.status,201);assert.equal(r.body.title,title);assert.equal(r.body.role,undefined);});
