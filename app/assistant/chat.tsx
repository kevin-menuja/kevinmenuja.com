"use client";
import {useRef,useState,useEffect} from "react";
import {Send,Square,RotateCcw,MessageCircle,ArrowUpRight} from "lucide-react";
import {Icon} from "../components/ui-icon";
type Source={id:string;title:string;href:string};
type Message={question:string;parts:{text:string;sourceId?:string}[];sources:Source[];mode:string;error?:string};
const suggestions=["What is Tavriq POS?","What qualifications has Kevin completed?","Explain OpsPilot AI.","Is Kevin open to remote roles?","Where can I download the CV?"];
export function AssistantChat(){
 const [question,setQuestion]=useState(""),[ai,setAi]=useState(false),[messages,setMessages]=useState<Message[]>([]),[busy,setBusy]=useState(false),[status,setStatus]=useState("");
 const active=useRef<AbortController|null>(null),field=useRef<HTMLTextAreaElement>(null);
 useEffect(()=>()=>active.current?.abort(),[]);
 async function ask(value:string){
  const q=value.trim();if(!q||q.length>400||active.current)return;
  const controller=new AbortController();active.current=controller;setBusy(true);setQuestion("");setStatus("Retrieving approved portfolio evidence…");
  setMessages(old=>[...old.slice(-7),{question:q,parts:[],sources:[],mode:""}]);
  const update=(fn:(m:Message)=>Message)=>setMessages(old=>old.map((m,i)=>i===old.length-1?fn(m):m));
  let completed=false;
  try{
   const response=await fetch("/api/assistant",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question:q,ai}),signal:controller.signal,cache:"no-store"});
   if(!response.ok){const error=await response.json();throw Error(typeof error.error==="string"?error.error:"Assistant unavailable.");}
   const reader=response.body?.getReader();if(!reader)throw Error("No response stream.");
   const decoder=new TextDecoder();let buffer="";
   try{while(true){
    const {done,value}=await reader.read();if(done)break;
    buffer+=decoder.decode(value,{stream:true});if(buffer.length>16000)throw Error("Response too large.");
    const lines=buffer.split("\n");buffer=lines.pop()??"";
    for(const line of lines){if(!line)continue;const event=JSON.parse(line);
     if(event.type==="start")update(m=>({...m,mode:event.mode}));
     if(event.type==="source"&&/^\/(?:resume|lab|projects\/(?:[a-z0-9-]+|kevinmenuja\.com))(?:#[a-z-]+)?$/.test(event.source.href))update(m=>({...m,sources:[...m.sources,event.source]}));
     if(event.type==="text")update(m=>({...m,parts:[...m.parts,{text:event.text,sourceId:event.sourceId}]}));
     if(event.type==="done")completed=true;
    }
   }}finally{reader.releaseLock();}
   if(!completed)throw Error("Response interrupted. Please retry.");
   setStatus("Response complete.");
  }catch(error){const message=controller.signal.aborted?"Response stopped.":error instanceof Error?error.message:"Assistant unavailable.";update(m=>({...m,error:message}));setStatus(message);}
  finally{if(active.current===controller){active.current=null;setBusy(false);}}
 }
 return <section className="assistant-panel" aria-labelledby="assistant-chat-title">
  <div className="assistant-panel-head"><Icon icon={MessageCircle} size="lg"/><div><h2 id="assistant-chat-title">Portfolio assistant</h2><p>Each question is independent. Answers cite approved public portfolio pages.</p></div><button type="button" className="button secondary" disabled={busy||!messages.length} onClick={()=>{setMessages([]);setStatus("Conversation cleared.");field.current?.focus();}}>Clear <Icon icon={RotateCcw} size="sm"/></button></div>
  <div className="assistant-thread" role="group" aria-label="Conversation">
   {!messages.length&&<div className="assistant-welcome"><h3>Explore the engineering work.</h3><p>Ask about Kevin&apos;s projects, completed qualifications, skills or recruitment. Try one of the questions below.</p></div>}
   {messages.map((m,i)=><article className="assistant-turn" key={i}><p className="assistant-question"><span className="eyebrow">YOU</span>{m.question}</p><div className="assistant-answer"><p className="eyebrow">{m.mode||"PORTFOLIO ASSISTANT"}</p>{m.parts.map((p,j)=><p key={j}>{p.text} {p.sourceId&&<a href={m.sources.find(s=>s.id===p.sourceId)?.href||"/resume"}>[{m.sources.find(s=>s.id===p.sourceId)?.title||"Source"}]</a>}</p>)}{m.error&&<p>{m.error}</p>}{m.sources.length>0&&<ul className="assistant-citations" aria-label="Sources">{m.sources.map(s=><li key={s.id}><a href={s.href}>{s.title} <Icon icon={ArrowUpRight} size="xs"/></a></li>)}</ul>}</div></article>)}
  </div>
  <div className="assistant-suggestions" role="group" aria-label="Suggested questions">{suggestions.map(q=><button type="button" key={q} disabled={busy} onClick={()=>ask(q)}>{q}</button>)}</div>
  <form className="assistant-form" onSubmit={e=>{e.preventDefault();void ask(question);}}>
   <label htmlFor="assistant-question">Your question</label><textarea ref={field} id="assistant-question" rows={3} value={question} maxLength={400} required disabled={busy} onChange={e=>setQuestion(e.target.value)}/>
   <label className="assistant-consent"><input type="checkbox" checked={ai} disabled={busy} onChange={e=>setAi(e.target.checked)}/> Allow optional AI-assisted source selection (question and retrieved public passages may be sent to OpenAI).</label>
   <p className="assistant-hint">{question.length}/400 · Do not include confidential or personal information. AI mode may be unavailable; local retrieval works without paid services.</p>
   <div className="actions"><button className="button primary" disabled={busy||!question.trim()} type="submit">Ask assistant <Icon icon={Send} size="sm"/></button>{busy&&<button className="button secondary" type="button" onClick={()=>active.current?.abort()}>Stop <Icon icon={Square} size="sm"/></button>}</div>
   <p role="status" className="assistant-hint">{status}</p>
  </form>
 </section>
}
