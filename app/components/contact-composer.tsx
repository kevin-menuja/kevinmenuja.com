"use client";
import { Send, Copy, Check, ChevronDown, LoaderCircle } from "lucide-react";
import { Icon } from "./ui-icon";
import {useState} from "react";
const address="kevinmenuja11@gmail.com";
const topics=["Remote engineering opportunity","Interview availability","Recruitment follow-up"];
const recruitmentTopics=topics;
const templates:Record<string,string>={
 "Remote engineering opportunity":"Role and company: \nJob description or link: \nRemote working arrangement: \nNext steps: ",
 "Interview availability":"Role and company: \nProposed date and time (including time zone): \nInterview format and duration: ",
 "Recruitment follow-up":"Role and company: \nRecruitment stage: \nNext steps: "
};
export function ContactComposer({recruitment=false}:{recruitment?:boolean}={}){
 const [name,setName]=useState("");const [email,setEmail]=useState("");const [topic,setTopic]=useState(topics[0]);const [message,setMessage]=useState("");const [notice,setNotice]=useState("");const [copying,setCopying]=useState(false);
 const copied=notice.startsWith("Draft copied.");
 const body=()=>["Hello Kevin,","",message.trim(),"","From: "+name.trim(),"Reply email: "+email.trim()].join("\r\n");
 function valid(form:HTMLFormElement){if(!form.reportValidity())return false;if(!name.trim()||message.replace(/\s/g,"").length<10){setNotice("Enter your name and a message containing at least 10 non-whitespace characters.");return false;}return true;}
 const mail=()=>"mailto:"+address+"?subject="+encodeURIComponent(topic)+"&body="+encodeURIComponent(body());
 return <form className="contact-composer" onSubmit={e=>{e.preventDefault();if(!valid(e.currentTarget))return;setNotice("Your email draft is ready. Send it from your email application; this website has not sent a message.");window.location.href=mail();}}>
 <h3>Prepare a recruitment inquiry</h3><p>For employment and interview inquiries only. Send via your email application. {recruitment?"Choose an inquiry type and optionally insert a template.":""}</p>
 <div className="contact-fields"><label>Your name<input required autoComplete="name" maxLength={100} value={name} onChange={e=>{setName(e.target.value);setNotice("");}}/></label><label>Email address<input type="email" required autoComplete="email" maxLength={254} value={email} onChange={e=>{setEmail(e.target.value);setNotice("");}}/></label></div>
 <label>Inquiry type<span className="select-control"><select value={topic} onChange={e=>{setTopic(e.target.value);setNotice("");}}>{(recruitment?recruitmentTopics:topics).map(t=><option key={t}>{t}</option>)}</select><Icon icon={ChevronDown} size="sm"/></span></label>
 {recruitment&&templates[topic]!==undefined&&<button className="button secondary recruitment-template" type="button" onClick={()=>{if(message.trim()&&!window.confirm("Replace your current message with this inquiry template?"))return;setMessage(templates[topic]);setNotice("Template inserted. Edit it before sending.");}}>{message.trim()?"Replace inquiry template":"Insert inquiry template"}</button>}
 <label>Message<textarea required minLength={10} maxLength={1200} rows={5} value={message} onChange={e=>{setMessage(e.target.value);setNotice("");}}/></label>
 <p className="contact-hint">{message.length}/1200 characters · Please do not include confidential data.</p>
 <div className="actions"><button type="submit" className="button primary">Open email draft <Icon icon={Send} size="sm"/></button><button type="button" className="button secondary" disabled={copying} aria-busy={copying} onClick={async e=>{if(!e.currentTarget.form||!valid(e.currentTarget.form))return;setCopying(true);setNotice("");try{await navigator.clipboard.writeText("To: "+address+"\nSubject: "+topic+"\n\n"+body());setNotice("Draft copied. Paste it into your email application and send.");}catch{setNotice("Clipboard unavailable. Select and copy your message manually or use Open email draft.");}finally{setCopying(false);}}}>{copying?"Copying…":copied?"Copied":"Copy draft"} <Icon icon={copying?LoaderCircle:copied?Check:Copy} size="sm" className={copying?"icon-spinning":undefined}/></button></div>
 <p className="contact-hint" role="status">{notice}</p>
 </form>;
}
