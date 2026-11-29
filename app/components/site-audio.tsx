"use client";
import { Volume2, VolumeX } from "lucide-react";
import { Icon } from "./ui-icon";
import {createContext,useContext,useEffect,useRef,useState,type ReactNode} from "react";
type Track="intro"|"music";
type AudioState={playing:boolean;track:Track;toggle:()=>void};
const AudioContext=createContext<AudioState>({playing:false,track:"intro",toggle:()=>{}});
const completed="km-intro-completed-v2";
const sources={intro:"/audio/introduction.mp3",music:"/audio/ambient.m4a"};
function readCompletion(){try{return window.sessionStorage.getItem(completed)==="yes";}catch{return false;}}
function rememberCompletion(){try{window.sessionStorage.setItem(completed,"yes");}catch{}}
export function SiteAudio({children}:{children:ReactNode}){
 const player=useRef<HTMLAudioElement>(null);
 const activeTrack=useRef<Track>("intro");
 const permitted=useRef(false);
 const [playing,setPlaying]=useState(false);
 const [track,setTrack]=useState<Track>("intro");
 function play(){const a=player.current;if(a&&permitted.current)void a.play().catch(()=>{});}
 function changeTrack(next:Track){
  const a=player.current;if(!a)return;
  activeTrack.current=next;setTrack(next);
  a.loop=next==="music";a.src=sources[next];a.load();
 }
 useEffect(()=>{
  const a=player.current;
  if(!a)return;
  // Default enabled on each document; a visitor can pause until the next full load.
  // A rejected autoplay attempt leaves the accessible manual sound control available.
  permitted.current=true;
  a.muted=false;
  a.defaultMuted=false;
  if(readCompletion()){
   activeTrack.current="music";a.loop=true;a.src=sources.music;a.load();
  }
  // Defer React state synchronization to the media events.
  if(permitted.current)void a.play().catch(()=>{});
  return()=>{a.pause();};
 },[]);
 function toggle(){
  const a=player.current;if(!a)return;
  if(!a.paused){permitted.current=false;a.pause();return;}
  permitted.current=true;a.muted=false;play();
 }
 return <AudioContext.Provider value={{playing,track,toggle}}>
  {children}
  <audio id="site-audio" ref={player} src={sources.intro} preload="none"
   onPlaying={()=>{setPlaying(true);setTrack(activeTrack.current);}}
   onPause={()=>setPlaying(false)}
   onEnded={()=>{if(activeTrack.current==="intro"){rememberCompletion();changeTrack("music");play();}}}
   onError={()=>{setPlaying(false);if(activeTrack.current==="intro"){changeTrack("music");play();}}}/>
 </AudioContext.Provider>;
}
export function SoundToggle(){
 const {playing,toggle}=useContext(AudioContext);
 return <button type="button" className="sound-toggle" aria-label={playing?"Mute website audio":"Enable website audio"} title={playing?"Mute website audio":"Enable website audio"} onClick={toggle}>
  <Icon icon={playing?Volume2:VolumeX}/>
 </button>;
}
