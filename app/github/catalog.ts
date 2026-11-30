import raw from "./snapshot.json" with {type:"json"};
import {validateSnapshot} from "./model.ts";
export const githubSnapshot=validateSnapshot(raw);
export const repositoryMetadata=(slug:string)=>githubSnapshot.repositories.find(r=>r.name===slug);
export const verifiedRepository=(slug:string)=>repositoryMetadata(slug)!==undefined;
