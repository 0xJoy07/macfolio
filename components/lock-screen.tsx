"use client";
import {useEffect,useLayoutEffect,useRef,useState} from "react";
import {AnimatePresence,motion,useReducedMotion} from "framer-motion";
import {gsap} from "gsap";
import {CornerDownLeft,MoonStar,Power,RotateCw,LockKeyhole} from "lucide-react";
import portfolio from "@/lib/profile.json";
import "./lock-screen.css";
type PowerAction="sleep"|"restart"|"shutdown"|"wake";
type Scene="boot"|"hello"|"lock"|"login";
const powerControls=[{action:"sleep",label:"Sleep",Icon:MoonStar},{action:"restart",label:"Restart",Icon:RotateCw},{action:"shutdown",label:"Shut Down",Icon:Power}] as const;
export function LockScreen({unlock,action,sleeping,reducedMotion=false,restarting=false}:{unlock:()=>void;action:(name:PowerAction)=>void;sleeping:boolean;reducedMotion?:boolean;restarting?:boolean}){
 const [scene,setScene]=useState<Scene>(restarting?"boot":"lock");
 const [now,setNow]=useState<Date|null>(null);
 const root=useRef<HTMLElement>(null),progress=useRef<HTMLDivElement>(null),hello=useRef<HTMLSpanElement>(null);
 const readyAt=useRef(Date.now()+500);
 const systemReduced=useReducedMotion(),reduced=!!(reducedMotion||systemReduced);
 const duration=reduced?.12:.65;
 function next(){if(Date.now()<readyAt.current)return;readyAt.current=Date.now()+750;if(sleeping){action("wake");setScene("lock");}else if(scene==="lock")setScene("login");else if(scene==="login")unlock();}
 useEffect(()=>{setNow(new Date());const t=setInterval(()=>setNow(new Date()),1000);return()=>clearInterval(t)},[]);
 useEffect(()=>{readyAt.current=Date.now()+(reduced?180:750);root.current?.focus({preventScroll:true});},[scene,sleeping,reduced]);
 useEffect(()=>{function key(e:KeyboardEvent){if(e.defaultPrevented||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==="Enter"||e.key===" "){if((e.target as HTMLElement)?.closest('.os-login-power'))return;e.preventDefault();next();}else if(e.key==="Escape"&&scene==="login")setScene("lock");}window.addEventListener("keydown",key);return()=>window.removeEventListener("keydown",key);});
 useLayoutEffect(()=>{
  if(sleeping)return;
  if(scene==="boot"){
   const timeline=gsap.timeline({onComplete:()=>setScene("hello")});
   timeline.fromTo(progress.current,{scaleX:0},{scaleX:1,duration:reduced?.3:2.2,ease:"power2.inOut",delay:reduced?0:.3});
   return()=>{timeline.kill()};
  }
  if(scene==="hello"){
   const timeline=gsap.timeline({onComplete:()=>setScene("lock")});
   timeline.fromTo(hello.current,{clipPath:"inset(0 100% 0 0)",opacity:0},{clipPath:"inset(0 0% 0 0)",opacity:1,duration:reduced?.15:1.5,ease:"power2.inOut",delay:duration}).to({}, {duration:reduced?.3:1.2});
   return()=>{timeline.kill()};
  }
 },[scene,sleeping,reduced,duration]);
 const active=sleeping?"sleep":scene;
 return <motion.section ref={root} tabIndex={-1} className="os-login" data-scene={active} aria-label={sleeping?"Sleeping":scene==="lock"?"Lock screen":scene==="login"?"Sign in to JoyOS":scene==="boot"?"Starting JoyOS":"Welcome to JoyOS"} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0,scale:reduced?1:1.06,filter:reduced?"blur(0px)":"blur(12px)"}} transition={{duration}}>
 <motion.div className="os-login-wallpaper" aria-hidden="true" animate={{scale:scene==="login"?1.06:1,opacity:active==="boot"||active==="sleep"?0:1}} transition={{duration:reduced?.1:1.1}}/>
 <AnimatePresence initial={false}>
 <motion.div className="os-session-scene" key={active} initial={{opacity:0,y:reduced?0:14,filter:reduced?"blur(0px)":"blur(8px)"}} animate={{opacity:1,y:0,filter:"blur(0px)"}} exit={{opacity:0,y:reduced?0:-18,filter:reduced?"blur(0px)":"blur(8px)"}} transition={{duration:reduced?.1:.45,ease:[.22,1,.36,1]}}>
 {active==="sleep"?<button className="os-login-wake" onClick={next}>Click or press Enter to wake</button>:scene==="boot"?<div className="os-boot" role="status" aria-label="Booting JoyOS"><img src="/media/apple.webp" alt="Apple"/><div className="os-boot-track"><div ref={progress}/></div></div>:scene==="hello"?<div className="os-hello"><span ref={hello}>hello</span><p>Welcome to JoyOS</p></div>:scene==="lock"?<button className="os-lock-touch" onClick={next} aria-label="Continue to login"><div className="os-lock-clock"><p>{now?.toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric"})}</p><time>{now?.toLocaleTimeString(undefined,{hour:"2-digit",minute:"2-digit",hour12:false})}</time></div><div className="os-lock-hint"><LockKeyhole size={19}/><span>Touch or press Enter to continue</span></div></button>:<><div className="os-login-user"><img src="/media/avatar.webp" alt="" className="os-login-avatar" width="108" height="108"/><h1>{portfolio.profile.name}</h1><motion.button className="os-login-submit" onClick={next} whileTap={{scale:.96}}><CornerDownLeft size={15}/>Sign In</motion.button><p>Press Enter to sign in</p></div><nav aria-label="Power controls" className="os-login-power">{powerControls.map(({action:command,label,Icon})=><motion.button key={command} onClick={()=>action(command)} whileTap={{scale:.95}}><span><Icon size={18}/></span>{label}</motion.button>)}</nav></>}
 </motion.div></AnimatePresence>
 </motion.section>;
}
