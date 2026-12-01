"use client";
import {useEffect,useRef,useState} from "react";
import {createPortal} from "react-dom";
import {motion} from "framer-motion";
import {Wifi,Bluetooth,Share2,Moon,Sun,Maximize2,PanelsTopLeft,Monitor,Volume2,Play,Pause,SlidersHorizontal,Keyboard} from "lucide-react";
import type {Prefs} from "./settings";

type Props={visible:boolean;online:boolean;focus:boolean;setFocus:(on:boolean)=>void;prefs:Prefs;update:(p:Partial<Prefs>)=>void;running:string[];open:(app:string)=>void;locked:boolean};
export function ControlCenter({visible,online,focus,setFocus,prefs,update,running,open,locked}:Props){
  const [brightness,light]=useState(100),[volume,sound]=useState(35),[playing,play]=useState(false);
  const [stage,setStage]=useState(false),[detail,setDetail]=useState(""),[mirroring,mirror]=useState(false);
  const [full,setFull]=useState(false);
  const audio=useRef<AudioContext|null>(null),gain=useRef<GainNode|null>(null);
  const capture=useRef<MediaStream|null>(null),screen=useRef<Window|null>(null);
  function stopMirror(){capture.current?.getTracks().forEach(t=>t.stop());capture.current=null;screen.current?.close();screen.current=null;mirror(false)}
  useEffect(()=>{const sync=()=>setFull(!!document.fullscreenElement);document.addEventListener("fullscreenchange",sync);return ()=>document.removeEventListener("fullscreenchange",sync)},[]);
  useEffect(()=>{if(!visible)setDetail("")},[visible]);
  useEffect(()=>{document.querySelector(".desktop")?.toggleAttribute("data-stage",stage && !locked);return ()=>document.querySelector(".desktop")?.removeAttribute("data-stage")},[stage,locked]);
  useEffect(()=>{if(gain.current&&audio.current)gain.current.gain.setTargetAtTime(volume/100*.055,audio.current.currentTime,.12)},[volume]);
  useEffect(()=>{if(locked){play(false);void audio.current?.suspend();if(capture.current)stopMirror()}},[locked]);
  useEffect(()=>()=>{void audio.current?.close();capture.current?.getTracks().forEach(t=>t.stop());screen.current?.close()},[]);
  async function toggleAudio(){try{
    if(!audio.current){const ctx=new AudioContext();audio.current=ctx;const g=ctx.createGain();g.gain.value=volume/100*.055;gain.current=g;g.connect(ctx.destination);
      for(const hz of [146.83,220,293.66]){const osc=ctx.createOscillator();osc.frequency.value=hz;osc.type="sine";osc.connect(g);osc.start()}}
    if(playing)await audio.current.suspend();else await audio.current.resume();play(!playing);
  }catch{setDetail("Audio playback is unavailable in this browser.")}}
  async function toggleMirror(){if(mirroring){stopMirror();return}
    if(!navigator.mediaDevices?.getDisplayMedia){setDetail("Screen mirroring requires browser support for screen sharing.");return}
    const target=window.open("","_blank","popup,width=960,height=600");
    if(!target){setDetail("Allow a popup to open the mirror display.");return}
    try{const stream=await navigator.mediaDevices.getDisplayMedia({video:true,audio:false});capture.current=stream;screen.current=target;
      const video=target.document.createElement("video");video.autoplay=true;video.muted=true;video.style.cssText="width:100vw;height:100vh;object-fit:contain";video.srcObject=stream;
      target.document.title="JoyOS mirror";target.document.body.style.cssText="margin:0;background:black";target.document.body.replaceChildren(video);
      stream.getVideoTracks()[0].onended=stopMirror;target.addEventListener("pagehide",stopMirror,{once:true});mirror(true)
    }catch{target.close();setDetail("Screen mirroring was not started.")}}
  async function share(){try{if(navigator.share)await navigator.share({title:"JoyOS",url:location.origin});else {await navigator.clipboard.writeText(location.origin);setDetail("Portfolio address copied.")}}catch{setDetail("Sharing was cancelled or unavailable.")}}
  return <>
    {!locked && brightness<100 && createPortal(<div className="os-dimmer" style={{opacity:(100-brightness)/135}}/>,document.body)}
    {stage && !locked && running.length>0 && createPortal(<nav className="os-stage-strip" aria-label="Stage Manager windows">{running.map(n=><button key={n} onClick={()=>open(n)}>{n}</button>)}</nav>,document.body)}
    {visible && !locked && <motion.section initial={{opacity:0,y:-5}} animate={{opacity:1,y:0}} transition={{duration:prefs.reducedMotion?0:.16}} className="os-popover os-control-center" aria-label="Control Center">
    <div className="cc-grid"><div className="cc-card cc-connections">
      <button onClick={()=>setDetail(online?"Browser network connection is online.":"Browser network connection is offline.")}><i><Wifi/></i><span>Wi-Fi<small>{online?"Connected":"Offline"}</small></span></button>
      <button onClick={()=>setDetail("Manage Bluetooth devices in your computer’s Bluetooth settings.")}><i><Bluetooth/></i><span>Bluetooth<small>Device settings</small></span></button>
      <button onClick={share}><i><Share2/></i><span>Share portfolio<small>Share link</small></span></button></div>
      <div className="cc-card cc-modes"><button aria-pressed={focus} onClick={()=>setFocus(!focus)}><i><Moon/></i><span>Focus<small>{focus?"On":"Off"}</small></span></button><button aria-pressed={prefs.dark} onClick={()=>update({dark:!prefs.dark})}><i><Moon/></i>Dark Mode</button></div>
      <div className="cc-pair"><button onClick={()=>setDetail("Keyboard backlight brightness is controlled by your device’s keyboard keys.")}><Keyboard/>Keyboard brightness</button><button onClick={async()=>{try{if(full)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{setDetail("Fullscreen is unavailable here.")}}}><Maximize2/>{full?"Exit fullscreen":"Enter fullscreen"}</button></div></div>
    <div className="cc-pair cc-utilities"><button aria-pressed={stage} onClick={()=>setStage(!stage)}><PanelsTopLeft/>Stage Manager</button><button aria-pressed={mirroring} onClick={toggleMirror}><Monitor/>{mirroring?"Stop mirroring":"Screen Mirroring"}</button></div>
    <label className="cc-slider">Display<span><Sun/><input aria-label="Display brightness" type="range" min="25" max="100" value={brightness} onChange={e=>light(+e.target.value)}/></span></label>
    <label className="cc-slider">Sound<span><Volume2/><input aria-label="Focus audio volume" type="range" value={volume} onChange={e=>sound(+e.target.value)}/></span></label>
    <button className="cc-media" onClick={toggleAudio} aria-label={playing?"Pause focus audio":"Play focus audio"}><span>Focus tones<small>JoyOS ambient audio</small></span>{playing?<Pause/>:<Play/>}</button>
    {detail && <p role="status">{detail}</p>}
    <button className="cc-edit" onClick={()=>open("Settings")}><SlidersHorizontal/>System Settings</button>
    </motion.section>}
  </>;
}
