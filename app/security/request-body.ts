export type BodyResult={ok:true;data:unknown}|{ok:false;status:400|408|413|415};
export async function readBoundedJson(request:Request,maxBytes=4096,timeoutMs=3000):Promise<BodyResult>{
 const encoding=request.headers.get("content-encoding");
 if(encoding&&encoding.toLowerCase()!=="identity")return {ok:false,status:415};
 const length=request.headers.get("content-length");
 if(length!==null){
  if(!/^\d+$/.test(length))return {ok:false,status:400};
  if(Number(length)>maxBytes)return {ok:false,status:413};
 }
 const reader=request.body?.getReader();
 if(!reader)return {ok:false,status:400};
 const decoder=new TextDecoder("utf-8",{fatal:true});
 let bytes=0,text="",timer:ReturnType<typeof setTimeout>|undefined,expired=false;
 const abort=()=>{expired=true;void reader.cancel().catch(()=>{});};
 const deadline=new Promise<never>((_,reject)=>{timer=setTimeout(()=>{abort();reject(Error("deadline"));},timeoutMs);});
 request.signal.addEventListener("abort",abort,{once:true});
 try{
  if(request.signal.aborted)return {ok:false,status:408};
  while(true){
   const {done,value}=await Promise.race([reader.read(),deadline]);
   if(expired)return {ok:false,status:408};
   if(done)break;
   bytes+=value.byteLength;
   if(bytes>maxBytes){void reader.cancel().catch(()=>{});return {ok:false,status:413};}
   text+=decoder.decode(value,{stream:true});
  }
  return {ok:true,data:JSON.parse(text+decoder.decode())};
 }catch{return {ok:false,status:expired?408:400};}
 finally{clearTimeout(timer);request.signal.removeEventListener("abort",abort);reader.releaseLock();}
}
