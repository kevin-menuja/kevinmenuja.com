import test from "node:test";
import assert from "node:assert/strict";
import {readBoundedJson} from "../app/security/request-body.ts";
const req=(body,headers={})=>new Request("http://localhost/api/example",{method:"POST",body,headers,...(body instanceof ReadableStream?{duplex:"half"}:{})});
test("bounded JSON reads valid UTF-8 and rejects malformed JSON",async()=>{
 assert.deepEqual(await readBoundedJson(req('{"question":"hello","ai":false}')),{ok:true,data:{question:"hello",ai:false}});
 assert.equal((await readBoundedJson(req("{"))).status,400);
 assert.equal((await readBoundedJson(req(new Uint8Array([255])))).status,400);
});
test("declared and streaming byte limits, invalid length and encodings",async()=>{
 assert.equal((await readBoundedJson(req("x",{"content-length":"4097"}))).status,413);
 assert.equal((await readBoundedJson(req("x",{"content-length":"1e2"}))).status,400);
 assert.equal((await readBoundedJson(req("x",{"content-encoding":"gzip"}))).status,415);
 const stream=new ReadableStream({start(c){c.enqueue(new Uint8Array(4097));c.close();}});
 assert.equal((await readBoundedJson(req(stream))).status,413);
});
test("slow request times out and cancels stream",async()=>{
 let cancelled=false;
 const s=new ReadableStream({cancel(){cancelled=true;}});
 assert.equal((await readBoundedJson(req(s),4096,25)).status,408);
 assert(cancelled);
});
test("aborted request is rejected",async()=>{
 const c=new AbortController();c.abort();
 const r=new Request("http://localhost",{method:"POST",body:"{}",signal:c.signal});
 assert.equal((await readBoundedJson(r)).status,408);
});
