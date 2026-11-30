import {readFile} from "node:fs/promises";
import {validateSnapshot} from "../app/github/model.ts";
const snapshot=validateSnapshot(JSON.parse(await readFile(new URL("../app/github/snapshot.json",import.meta.url),"utf8")));
const age=Date.now()-Date.parse(snapshot.checkedAt);
if(age<0||age>72*60*60*1000)throw Error("Public GitHub snapshot is older than 72 hours or dated in the future; refresh and review before release.");
console.log("Public snapshot freshness gate passed (<=72h).");
