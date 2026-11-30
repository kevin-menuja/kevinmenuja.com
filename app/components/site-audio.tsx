"use client";
import { Headphones, Play, Volume2, VolumeX } from "lucide-react";
import { Icon } from "./ui-icon";
import {createContext,useContext,useCallback,useEffect,useRef,useState,type ReactNode} from "react";
type Track="intro"|"music";
type Prompt="none"|"blocked"|"unavailable";
type AudioState={playing:boolean;track:Track;prompt:Prompt;firstInteraction:boolean;toggle:()=>void;start:()=>void;dismiss:()=>void};
const AudioContext=createContext<AudioState>({playing:false,track:"intro",prompt:"none",firstInteraction:false,toggle:()=>{},start:()=>{},dismiss:()=>{}});
const completed="km-intro-completed-v2";
const sources={intro:"/audio/introduction.mp3",music:"/audio/ambient.m4a"};
function readCompletion(){try{return window.sessionStorage.getItem(completed)==="yes";}catch{return false;}}
function rememberCompletion(){try{window.sessionStorage.setItem(completed,"yes");}catch{}}
export function SiteAudio({children}:{children:ReactNode}){
 const player=useRef<HTMLAudioElement>(null);
 const activeTrack=useRef<Track>("intro");
 const permitted=useRef(false);
 const request=useRef(0);
 const [playing,setPlaying]=useState(false);
 const [track,setTrack]=useState<Track>("intro");
 const [prompt,setPrompt]=useState<Prompt>("none");
 const [firstInteraction,setFirstInteraction]=useState(true);
 const play=useCallback(()=>{
  const a=player.current;if(!a||!permitted.current)return;
  const id=++request.current;
  void a.play().catch((error:unknown)=>{
   if(id!==request.current||!permitted.current)return;
   if(error instanceof DOMException&&error.name==="AbortError")return;
   setPlaying(false);setTrack(activeTrack.current);
   setPrompt(error instanceof DOMException&&error.name==="NotAllowedError"?"blocked":"unavailable");
  });
 },[]);
 function changeTrack(next:Track){
  const a=player.current;if(!a)return;
  ++request.current;
  activeTrack.current=next;setTrack(next);
  a.loop=next==="music";a.src=sources[next];a.load();
 }
 useEffect(()=>{
  const a=player.current;
  if(!a)return;
  // Attempt audible playback once per document; browser permission is authoritative.
  permitted.current=true;a.muted=false;a.defaultMuted=false;
  if(readCompletion()){
   activeTrack.current="music";a.loop=true;a.src=sources.music;a.load();
  }
  play();
  return()=>{++request.current;permitted.current=false;a.pause();};
 },[play]);
 // Retry synchronously in a trusted click activation, not in a timer or effect.
 // Explicit audio controls, forms, media and external actions retain their own behavior.
 useEffect(()=>{
  if(prompt!=="blocked"||!firstInteraction)return;
  const activate=(event:MouseEvent)=>{
   if(!event.isTrusted||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
   const target=event.target;
   if(!(target instanceof Element)||target.closest(".audio-invitation,.sound-toggle,form,input,textarea,select,[contenteditable]:not([contenteditable='false']),audio,video,[download],a[target='_blank'],a[href^='mailto:'],a[href^='tel:']"))return;
   if(!permitted.current||!player.current?.paused)return;
   // Disarm before playback so the retry is at most once per document.
   document.removeEventListener("click",activate,true);
   setFirstInteraction(false);
   player.current.muted=false;
   play();
  };
  document.addEventListener("click",activate,true);
  return()=>document.removeEventListener("click",activate,true);
 },[prompt,firstInteraction,play]);
 function start(){
  const a=player.current;if(!a)return;
  setFirstInteraction(false);permitted.current=true;a.muted=false;play();
 }
 function dismiss(){
  ++request.current;permitted.current=false;setFirstInteraction(false);player.current?.pause();setPlaying(false);setPrompt("none");
 }
 function toggle(){
  const a=player.current;if(!a)return;
  if(!a.paused){dismiss();return;}
  start();
 }
 return <AudioContext.Provider value={{playing,track,prompt,firstInteraction,toggle,start,dismiss}}>
  {children}
  <audio id="site-audio" ref={player} src={sources.intro} preload="none"
   onPlaying={()=>{if(!permitted.current){player.current?.pause();return;}setPlaying(true);setTrack(activeTrack.current);setFirstInteraction(false);setPrompt("none");}}
   onPause={()=>setPlaying(false)}
   onEnded={()=>{if(activeTrack.current==="intro"){rememberCompletion();changeTrack("music");play();}}}
   onError={()=>{setPlaying(false);if(!permitted.current)return;if(activeTrack.current==="intro"){changeTrack("music");play();}else{setPrompt("unavailable");}}}/>
 </AudioContext.Provider>;
}
export function SoundToggle(){
 const {playing,toggle}=useContext(AudioContext);
 return <button id="website-audio-control" type="button" className="sound-toggle" aria-label={playing?"Mute website audio":"Enable website audio"} title={playing?"Mute website audio":"Enable website audio"} onClick={toggle}>
  <Icon icon={playing?Volume2:VolumeX}/>
 </button>;
}
export function AudioInvitation(){
 const {prompt,track,firstInteraction,start,dismiss}=useContext(AudioContext);
 if(prompt==="none")return null;
 const intro=track==="intro",failed=prompt==="unavailable";
 function focusSound(){document.getElementById("website-audio-control")?.focus({preventScroll:true});}
 return <section className="audio-invitation" aria-label="Website audio invitation">
  <div className="audio-invitation-copy">
   <span className="audio-invitation-icon"><Icon icon={Headphones}/></span>
   <div><p className="audio-invitation-title">{failed?"Audio is temporarily unavailable":"Experience my portfolio"}</p>
    <p className="audio-invitation-description">{failed?"Try again or continue without sound.":intro?"Listen to my personal introduction · 26 sec":"Listen to the background music"}</p>
    {!failed&&firstInteraction&&<p className="audio-invitation-description audio-interaction-notice">Sound may start on your first click or tap. Choose Continue without sound to opt out.</p>}</div>
  </div>
  <div className="audio-invitation-actions">
   <button type="button" className="audio-invitation-play" onClick={()=>{focusSound();start();}}><Icon icon={Play} size="sm"/>{failed?"Try audio again":intro?"Play Introduction":"Play Background Music"}</button>
   <button type="button" className="audio-invitation-skip" onClick={()=>{focusSound();dismiss();}}>Continue without sound</button>
  </div>
 </section>;
}
