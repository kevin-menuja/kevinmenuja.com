import {spawn} from "node:child_process";
import {once} from "node:events";
import assert from "node:assert/strict";
const origin="http://127.0.0.1:43876";
const server=spawn(process.execPath,["node_modules/next/dist/bin/next","start","-H","127.0.0.1","-p","43876"],{stdio:"ignore"});
try{
 let ready=false;
 for(let i=0;i<80;i++){if(server.exitCode!==null)break;try{if((await fetch(origin+"/api/health",{signal:AbortSignal.timeout(1000)})).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,200));}
 assert(ready,"Smoke server did not start");
 const test=spawn(process.execPath,["scripts/smoke-release.mjs"],{stdio:"inherit",env:{...process.env,PORTFOLIO_TEST_ORIGIN:origin,SMOKE_MODE:process.env.VERCEL_ENV==="preview"?"preview":"production"}});
 const [code]=await once(test,"exit");assert.equal(code,0);
}finally{server.kill("SIGTERM");}
