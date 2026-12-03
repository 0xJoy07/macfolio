"use client";
import { useEffect, useState, useRef, useLayoutEffect, type ReactNode, type PointerEvent as ReactPointerEvent } from "react";
import dynamic from "next/dynamic";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useDragControls,
  useMotionValue,
  animate,
  useReducedMotion,
} from "framer-motion";
import { Minus, Maximize2, X } from "lucide-react";
import { About } from "./about";
import { Spotlight } from "./spotlight";
import { Mail, Timeline } from "./apps";
import { profile, repos } from "@/lib/projects";
import { Finder } from "./finder";
import { Terminal } from "./terminal";
import { Settings, defaultPrefs, type Prefs } from "./settings";
import { Calendar, Launchpad } from "./extras";
import { DesktopChrome } from "./desktop-chrome";
import { Safari } from "./safari";
import { foldWindow } from "./window-fold";
import "./shell.css";
import { Chat } from "./chat";
import { icons, Dock } from "./dock";
import { LockScreen } from "./lock-screen";
const Ambient = dynamic(() => import("./ambient"), { ssr: false });
type Win = { name: string; full: boolean; min: boolean };
const spring = {
  type: "spring" as const,
  stiffness: 310,
  damping: 33,
  mass: 0.8,
};
function WindowFrame({
  win,
  z,
  focus,
  change,
  children,
  reducedMotion,
}: {
  win: Win;
  z: number;
  focus: () => void;
  change: (action: string) => void;
  children: ReactNode;
  reducedMotion: boolean;
}) {
  const controls = useDragControls(),
    x = useMotionValue(0),
    y = useMotionValue(0),
    reduced = useReducedMotion();
  const frame = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (!frame.current || reduced || reducedMotion) return;
    return foldWindow(frame.current, win.name, !win.min);
  }, [win.name, win.min, reduced, reducedMotion]);
  const lastPosition = useRef({ x: 0, y: 0 });
  const previousFull = useRef(false);
  const customSize = useRef<{width:number;height:number}|null>(null);
  const [resizing, setResizing] = useState(false);
  const resizeStart = useRef<{edge:string;px:number;py:number;left:number;top:number;right:number;bottom:number;vw:number;vh:number}|null>(null);
  const [viewport,setViewport] = useState({width:1000,height:800});
  const [bounds, setBounds] = useState({ width: 0, height: 0, centerY: 0, full:false });
  useLayoutEffect(() => {
    const slot = frame.current?.parentElement;
    if (!slot) return;
    const dock = slot.closest(".desktop")?.querySelector(".dock");
    const measure = () => {
      const w = slot.clientWidth, h = slot.clientHeight;
      if (!w || !h) return;
      setViewport({width:w,height:h});
      const bottom = 0;
      const mobile = w <= 620;
      const width = win.full ? w : Math.min(w,customSize.current?.width ?? (mobile ? w - 12 : Math.min(850, w - 100)));
      const height = win.full ? h - 33 - bottom : Math.min(h-33,customSize.current?.height ?? (mobile ? h - 118 : Math.min(570, h - 152)));
      if(!win.full){x.set(Math.max(-(w-width)/2,Math.min((w-width)/2,x.get())));y.set(Math.max(33-(h-height)/2,Math.min((h-height)/2,y.get())));}
      const centerY = win.full ? (33 - bottom) / 2 : 0;
      setBounds(b => b.width === width && b.height === height && b.centerY === centerY && b.full === win.full ? b : {width, height, centerY, full:win.full});
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(slot);
    if (dock) observer.observe(dock);
    return () => observer.disconnect();
  }, [win.full]);
  useLayoutEffect(() => {
    if (!bounds.width || bounds.full !== win.full) return;
    if (win.full && !previousFull.current) lastPosition.current = {x: x.get(), y: y.get()};
    if (!win.full && !previousFull.current) return;
    previousFull.current = win.full;
    const target = win.full ? { x: 0, y: bounds.centerY } : lastPosition.current;
    const timing = reduced || reducedMotion ? {duration: 0} : spring;
    const horizontal = animate(x, target.x, timing);
    const vertical = animate(y, target.y, timing);
    return () => { horizontal.stop(); vertical.stop(); };
  }, [bounds, win.full, reduced, reducedMotion, x, y]);
  function beginResize(e:ReactPointerEvent<HTMLDivElement>,edge:string){
    if(win.full||e.button!==0||!frame.current)return;
    e.preventDefault();e.stopPropagation();focus();
    const r=frame.current.getBoundingClientRect();
    resizeStart.current={edge,px:e.clientX,py:e.clientY,left:r.left,top:r.top,right:r.right,bottom:r.bottom,vw:viewport.width,vh:viewport.height};
    e.currentTarget.setPointerCapture(e.pointerId);setResizing(true);
  }
  function moveResize(e:ReactPointerEvent<HTMLDivElement>){
    const s=resizeStart.current;if(!s)return;
    const dx=e.clientX-s.px,dy=e.clientY-s.py,minW=Math.min(320,s.vw),minH=Math.min(220,s.vh-33);
    let {left,top,right,bottom}=s;
    if(s.edge.includes('e'))right=Math.max(left+minW,Math.min(s.vw,right+dx));
    if(s.edge.includes('w'))left=Math.min(right-minW,Math.max(0,left+dx));
    if(s.edge.includes('s'))bottom=Math.max(top+minH,Math.min(s.vh,bottom+dy));
    if(s.edge.includes('n'))top=Math.min(bottom-minH,Math.max(33,top+dy));
    const width=right-left,height=bottom-top;
    customSize.current={width,height};
    x.set((left+right-s.vw)/2);y.set((top+bottom-s.vh)/2);
    setBounds({width,height,centerY:0,full:false});
  }
  function endResize(){resizeStart.current=null;setResizing(false);}
  return (
    <div
      className="windowSlot"
      style={{ zIndex: z, pointerEvents: "none" }}
      data-minimized={win.min}
      inert={win.min}
    >
      <motion.section
        ref={frame}
        aria-label={win.name + " window"}
          className={"window " + (win.full ? "full" : "") + (resizing ? " resizing" : "")}
        drag={!win.full}
        dragControls={controls}
        dragListener={false}
        dragMomentum={false}
          dragElastic={0}
        dragConstraints={{
            left: -(viewport.width-bounds.width)/2,
            right: (viewport.width-bounds.width)/2,
            top: 33-(viewport.height-bounds.height)/2,
            bottom: (viewport.height-bounds.height)/2,
        }}
        style={{
          x,
          y,

          pointerEvents: win.min ? "none" : "auto",
        }}
        animate={bounds.width ? { width: bounds.width, height: Math.max(90, bounds.height), borderRadius: win.full ? 0 : 15 } : undefined}
        initial={false}
        exit={{ opacity: 0, scale: 0.79 }}
          transition={resizing || reduced || reducedMotion ? {duration: 0} : spring}
        onFocusCapture={focus}
        onPointerDown={focus}
      >
        <header
          className="titlebar"
          onPointerDown={(e) => {
            if (!win.full && !(e.target as HTMLElement).closest("button"))
              controls.start(e);
          }}
          onDoubleClick={(e) => {
            if (!(e.target as HTMLElement).closest("button")) change("full");
          }}
        >
          <div className="traffic">
            {[
              [X, "close", "Close"],
              [Minus, "min", "Minimize"],
              [Maximize2, "full", win.full ? "Restore" : "Maximize"],
            ].map(([Icon, action, label]: any) => (
              <button
                key={action}
                aria-label={label + " " + win.name}
                onClick={() => change(action)}
              >
                <Icon size={9} />
              </button>
            ))}
          </div>
          <b>{win.name}</b>
          <span />
        </header>
        <div className="appContent">{children}</div>
          {!win.full && ['n','e','s','w','ne','nw','se','sw'].map(edge=><div key={edge} aria-hidden="true" className={'windowResize windowResize-'+edge} onPointerDown={e=>beginResize(e,edge)} onPointerMove={moveResize} onPointerUp={endResize} onPointerCancel={endResize} onLostPointerCapture={endResize}/>)}
      </motion.section>
    </div>
  );
}

const folders = ["Overview", "Downloads", "Desktop", "Research", "Repositories"];
type Destination = { name: string; serial: number };
export default function Desktop() {
  const [locked, lock] = useState(true);
  const [bootCycle,setBootCycle]=useState(0);
  const [restarting,setRestarting]=useState(false);
  const [sleeping, setSleeping] = useState(false);
  const [ready, setReady] = useState(false);
  const [prefs, setPrefs] = useState<Prefs>(defaultPrefs);
  const themeFrame=useRef(0);
  useEffect(()=>()=>cancelAnimationFrame(themeFrame.current),[]);
  const [now, setNow] = useState<Date|null>(null);
  const [windows, setWins] = useState<Win[]>([]);
  const [spotlight, spot] = useState(false);
  const [activity, setActivity] = useState({text:"", id:0});
  function notify(text:string){setActivity(last => ({text, id:last.id+1}));}
  const [folder, setFolder] = useState<Destination>({name:"Overview",serial:0});
  const [settings, setSettings] = useState<Destination>({name:"General",serial:0});
  const [safari, setSafari] = useState<Destination>({name:"",serial:0});
  useEffect(()=>{
    setNow(new Date());
    const timer=setInterval(()=>setNow(new Date()),1000);
    try {
      const defaults={...defaultPrefs, dark:(localStorage.getItem("joyos-theme") || (matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"))==="dark"};
      const saved=JSON.parse(localStorage.getItem("joyos-preferences")||"{}");
      for(const key of Object.keys(defaults) as (keyof Prefs)[]) {
        if(typeof saved?.[key] === typeof defaults[key]) Object.assign(defaults,{[key]:saved[key]});
      }
      setPrefs(defaults);
      lock(true);
    } catch {}
    const profileTarget = new URLSearchParams(window.location.search).get("profile");
    if (profileTarget && ["GitHub","LinkedIn","Website"].includes(profileTarget)) open("Safari:" + profileTarget);
    setReady(true);
    return ()=>clearInterval(timer);
  },[]);
  useEffect(()=>{
    if(ready) try{localStorage.setItem("joyos-preferences",JSON.stringify(prefs));localStorage.setItem("joyos-theme",prefs.dark?"dark":"light")}catch{}
  },[prefs,ready]);
  function update(patch:Partial<Prefs>){
    if(patch.dark!==undefined && patch.dark!==prefs.dark){
      const desktop=document.querySelector('.desktop');
      desktop?.setAttribute('data-theme-switching','');
      cancelAnimationFrame(themeFrame.current);
      themeFrame.current=requestAnimationFrame(()=>{
        themeFrame.current=requestAnimationFrame(()=>desktop?.removeAttribute('data-theme-switching'));
      });
    }
    setPrefs(prev=>({...prev,...patch}));
  }
  function unlock(){lock(false);setRestarting(false);}
  function relock(){lock(true);spot(false);setRestarting(false);}
  function open(request:string) {
    let name=request;
    if(request.startsWith("Safari:")){
      name="Safari";setSafari(last=>({name:request.slice("Safari:".length),serial:last.serial+1}));
    } else if(folders.includes(request)){
      name="Finder";setFolder(last=>({name:request,serial:last.serial+1}));
    } else if(request==="System About"){
      name="Settings";setSettings(last=>({name:"About",serial:last.serial+1}));
    }
    if(!Object.hasOwn(icons,name)) return;
    setWins(ws=>[...ws.filter(w=>w.name!==name),{name,full:ws.find(w=>w.name===name)?.full??false,min:false}]);
    notify("Opened "+request);
    spot(false);
  }
  function openProject(name:string){
    setSafari(last=>({name,serial:last.serial+1}));open("Safari");
  }
  function focus(name:string){setWins(ws=>{
    const target=ws.find(w=>w.name===name);
    if(!target||target.min||ws.at(-1)?.name===name)return ws;
    return [...ws.filter(w=>w!==target),target];
  })}
  function change(name:string,action:string){
    setWins(ws=>action==="close"?ws.filter(w=>w.name!==name):ws.map(w=>w.name!==name?w:{...w,min:action==="min",full:action==="full"?!w.full:w.full}));
    notify(name+(action==="close"?" closed":action==="min"?" minimized":" resized"));
  }
  const front=windows.filter(w=>!w.min).at(-1);
  function action(command:string){
    if (command.startsWith("close:")) { change(command.slice(6),"close"); return; }
    switch(command){
      case "sleep":relock();setSleeping(true);break;
      case "wake":setSleeping(false);break;
      case "logout":setWins([]);setSleeping(false);relock();break;
      case "lock":setSleeping(false);relock();break;
      case "restart":relock();setSleeping(false);setWins([]);setRestarting(true);setBootCycle(v=>v+1);break;
      case "shutdown":relock();window.close();if(!window.closed)window.location.replace("about:blank");break;
      case "spotlight":spot(true);break;
      case "desktop":setWins(ws=>ws.map(w=>({...w,min:true})));notify("Showing desktop");break;
      case "close":if(front)change(front.name,"close");break;
      case "minimize":if(front)change(front.name,"min");break;
      case "maximize":if(front)change(front.name,"full");break;
    }
  }
  useEffect(()=>{
    function key(e:KeyboardEvent){
      if(locked)return;
      if ((e.metaKey || e.ctrlKey) && !e.altKey && (e.code === "Space" || e.key === " " || e.key.toLowerCase() === "k")) {
        e.preventDefault();
        if (!e.repeat) spot(v => !v);
        return;
      }
      if(e.key==="Escape"&&!spotlight&&!e.defaultPrevented && front?.full)change(front.name,"full");
    }
    window.addEventListener("keydown",key);return ()=>window.removeEventListener("keydown",key);
  },[locked,spotlight,front]);
  function content(n:string){
    switch(n){
      case "Finder":return <Finder key={folder.serial} initial={folder.name} open={open}/>;
      case "Safari":return <Safari serial={safari.serial} initial={safari.name}/>;
      case "Launchpad":return <Launchpad open={open}/>;
      case "Calendar":return <Calendar/>;
      case "Mail":return <Mail/>;
      case "Messages":return <Chat/>;
      case "Timeline":return <Timeline/>;
      case "About":return <About open={open}/>;
      case "Terminal":return <Terminal open={open}/>;
      case "Résumé":return <div className="resumePreview"><a download="Joy-Sengupta-Resume.pdf" href="/resume.pdf">Download résumé PDF ↓</a><object data="/resume.pdf" type="application/pdf" aria-label="Joy Sengupta résumé"><a href="/resume.pdf" target="_blank" rel="noreferrer">Open résumé PDF ↗</a></object></div>;
      case "Settings":return <Settings key={settings.serial} prefs={prefs} update={update} open={open} initial={settings.name}/>;
    }
  }
  const wallpaper=prefs.wallpaper==="auto" ? (prefs.dark?"night":"day") : prefs.wallpaper;
  return <MotionConfig reducedMotion={prefs.reducedMotion?"always":"user"} transition={spring}>
    <main className={"desktop "+(prefs.dark?"night":"day")} data-wallpaper={wallpaper}>
      <div className="wallpaper"/><div className="nightWallpaper"/>{!prefs.reducedMotion && <Ambient/>}
      <motion.div className="desktopSession" initial={false} animate={{opacity:locked?0:1,scale:locked&&!prefs.reducedMotion?1.035:1,filter:locked&&!prefs.reducedMotion?"blur(8px)":"none"}} transition={{duration:prefs.reducedMotion?.12:.8,ease:[.22,1,.36,1]}} style={{pointerEvents:locked?"none":"auto"}} onClickCapture={e=>{
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
        const link = (e.target as Element).closest<HTMLAnchorElement>("a[href]");
        if (!link || link.hasAttribute("download") || link.closest(".safariApp")) return;
        const url = new URL(link.href);
        const normalize = (address:string) => address.toLowerCase().replace(/\/$/, "");
        const bookmark = [profile.github, profile.linkedin, profile.website].find(address => normalize(address) === normalize(url.href));
        const repo = repos.find(r=>normalize(r.url)===normalize(url.href) || (url.origin===location.origin && url.pathname.toLowerCase()==="/projects/"+r.name.toLowerCase()));
        if (bookmark || repo) { e.preventDefault(); open("Safari:"+(bookmark || repo!.name)); }
      }} inert={locked} aria-hidden={locked}>
        <DesktopChrome front={front?.name??null} running={windows.map(w=>w.name)} now={now} prefs={prefs} update={update} open={open} action={action} activity={activity.text} activityId={activity.id} locked={locked}/>
        <div className="shortcuts">{["Repositories","Research","Downloads"].map(n=><button key={n} onClick={()=>open(n)}><img src="/media/folder.webp" alt=""/>{n}</button>)}</div>
        <AnimatePresence>{windows.map((w,i)=><WindowFrame key={w.name} win={w} z={10+i} reducedMotion={prefs.reducedMotion} focus={()=>focus(w.name)} change={a=>change(w.name,a)}>{content(w.name)}</WindowFrame>)}</AnimatePresence>
        <AnimatePresence>{!front?.full && <Dock key="desktop-dock" open={open} running={windows.map(w=>w.name)} magnify={prefs.magnify&&!prefs.reducedMotion}/>}</AnimatePresence>
        {spotlight&&!locked && <Spotlight open={open} project={openProject} dismiss={()=>spot(false)}/>}
      </motion.div>
      <AnimatePresence>{locked&&<LockScreen key={bootCycle} restarting={restarting} unlock={unlock} action={action} sleeping={sleeping} reducedMotion={prefs.reducedMotion}/>}</AnimatePresence>
    </main>
  </MotionConfig>;
}
