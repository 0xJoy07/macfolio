"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import {
  ArrowUpRight, CalendarDays, Check, ChevronDown, CircleHelp, Clock3, Columns2,
  Folder, Globe2, LayoutGrid, LockKeyhole, Maximize2, Minus, Moon, Pause,
  Play, Power, RotateCcw, Search, Settings2, SlidersHorizontal, Sun,
  Timer, Wifi, WifiOff, X,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ControlCenter } from "./control-center";
import type { Prefs } from "./settings";
import "./chrome.css";

type ChromeProps = {
  front: string | null;
  running: string[];
  now: Date | null;
  prefs: Prefs;
  update: (patch: Partial<Prefs>) => void;
  open: (name: string) => void;
  action: (name: string) => void;
  activity: string;
  activityId:number;
  locked?: boolean;
};

type Notification = { id:number; title:string; message:string; time:number };
type MenuItem = { label: string; run: () => void; icon?: ReactNode; disabled?: boolean; group?: boolean; next?: string };
const duration = 25 * 60;
const clockText = (seconds: number) => Math.floor(seconds / 60).toString().padStart(2, "0") + ":" + (seconds % 60).toString().padStart(2, "0");

function CalendarWidget({ date, open }: { date: Date; open: () => void }) {
  const start = new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  const days = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  return <button className="os-calendar-widget" onClick={open} aria-label="Open Calendar">
    <div className="os-calendar-date">
      <span>{date.toLocaleDateString(undefined, { weekday: "long" })}</span>
      <strong>{date.getDate()}</strong>
      <small>{date.toLocaleDateString(undefined, { month: "long", year: "numeric" })}</small>
    </div>
    <div className="os-calendar-grid" aria-hidden>
      {["S","M","T","W","T","F","S"].map((d,i) => <b key={"w"+i}>{d}</b>)}
      {Array.from({length:start}, (_,i) => <span key={"s"+i} />)}
      {Array.from({length:days}, (_,i) => <span className={i+1 === date.getDate() ? "today" : ""} key={i}>{i+1}</span>)}
    </div>
  </button>;
}

export function DesktopChrome({ front, running, now, prefs, update, open, action, activity, activityId, locked }: ChromeProps) {
  const [menu, setMenu] = useState("");
  const [islandOpen, setIsland] = useState(false);
  const [notice, setNotice] = useState("");
  const [online, setOnline] = useState(true);
  const [seconds, setSeconds] = useState(duration);
  const [deadline, setDeadline] = useState(0);
  const [restored, setRestored] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
  const nextId = useRef(0);
  const latestActivity = useRef(0);
  const greeted = useRef(false);
  const [menuLeft, setMenuLeft] = useState(8);
  const osReduced = useReducedMotion();
  const reduced = prefs.reducedMotion || osReduced;
  const spring = { type: "spring" as const, stiffness: 350, damping: 37, mass: 0.8 };
  function record(title:string, message:string) {
    const item = { id: ++nextId.current, time: Date.now(), title, message };
    setNotifications(previous => [item, ...previous].slice(0, 30));
  }
  useEffect(() => {
    if (!locked && !greeted.current) {
      greeted.current = true;
      record("Welcome back", "Joy’s portfolio desktop is ready.");
    }
  }, [locked]);
  useEffect(() => {
    if (front) setRecent(previous => [front, ...previous.filter(n => n !== front)].slice(0, 8));
  }, [front]);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("joyos-focus") || "null");
      if (saved && Number.isFinite(saved.seconds) && saved.seconds >= 0 && saved.seconds <= duration) {
        setSeconds(saved.seconds);
        if (Number.isFinite(saved.deadline)) setDeadline(saved.deadline);
      }
    } catch {}
    setRestored(true);
  }, []);
  useEffect(() => {
    if (restored) try {
      const value = JSON.stringify({ deadline, seconds: deadline ? duration : seconds });
      if (localStorage.getItem("joyos-focus") !== value) localStorage.setItem("joyos-focus", value);
    } catch {}
  }, [restored, deadline, seconds]);
  const region = useRef<HTMLElement>(null);
  const island = useRef<HTMLDivElement>(null);
  const islandDetail=useRef<HTMLDivElement>(null);
  const islandTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const [islandHeight,setIslandHeight]=useState(100);
  function hoverIsland(expand:boolean){
    if(islandTimer.current)clearTimeout(islandTimer.current);
    islandTimer.current=setTimeout(()=>{if(expand)setMenu("");setIsland(expand)},expand?160:280);
  }
  useEffect(()=>()=>{if(islandTimer.current)clearTimeout(islandTimer.current)},[]);
  useEffect(()=>{
    const element=islandDetail.current;if(!element)return;
    const measure=()=>setIslandHeight(Math.ceil(element.getBoundingClientRect().height));
    measure();const observer=new ResizeObserver(measure);observer.observe(element);return()=>observer.disconnect();
  },[locked,running.length]);
  const trigger = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const sync = () => setOnline(navigator.onLine);
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);
  useEffect(() => {
    if (!activity || activityId === latestActivity.current) return;
    latestActivity.current = activityId;
    record("Desktop", activity);
    setNotice(activity);
    const timeout = window.setTimeout(() => setNotice(""), 3500);
    return () => clearTimeout(timeout);
  }, [activity,activityId]);
  useEffect(() => {
    if (!deadline) return;
    const tick = () => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSeconds(left);
      if (!left) {setDeadline(0); record("Focus complete", "Your 25-minute focus session has ended.");}
    };
    tick();
    const id = window.setInterval(tick, 500);
    return () => clearInterval(id);
  }, [deadline]);
  useEffect(() => {
    if (!menu && !islandOpen) return;
    const outside = (event: PointerEvent) => {
      if (!region.current?.contains(event.target as Node)) setMenu("");
      if (!island.current?.contains(event.target as Node)) {setIsland(false);}
    };
    const escape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopImmediatePropagation();
      
      if (menu) trigger.current?.focus();
      if (islandOpen) island.current?.querySelector("button")?.focus();
      setMenu("");
      setIsland(false);
    };
    document.addEventListener("pointerdown", outside);
    window.addEventListener("keydown", escape, true);
    return () => {
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("keydown", escape, true);
    };
  }, [menu, islandOpen]);
  useEffect(() => {
    if (locked) { setMenu(""); setIsland(false); }
  }, [locked]);
  if (locked) return null;

  function dispatch(fn: () => void) {
    setMenu("");
    setIsland(false);
    fn();
  }
  function launch(name: string, label = name, icon?: ReactNode): MenuItem {
    return {label, icon, run: () => open(name)};
  }
  function command(name: string, label: string, icon: ReactNode, disabled = false): MenuItem {
    return {label, icon, disabled, run: () => action(name)};
  }
  const windowItems: MenuItem[] = [
    command("minimize","Minimize",<Minus/>,!front),
    command("maximize","Zoom / Restore",<Maximize2/>,!front),
    command("close","Close Window",<X/>,!front),
  ];
  const menus: Record<string, MenuItem[]> = {
    Apple: [
      launch("System About", "About This Mac"),
      {...launch("Settings", "System Settings…"), group:true},
      launch("Launchpad", "App Store…"),
      {label:"Recent Items", group:true, next:"Recent Items", run:()=>setMenu("Recent Items")},
      {label:"Force Quit…", group:true, next:"Force Quit", run:()=>setMenu("Force Quit")},
      {...command("sleep", "Sleep", null), group:true},
      command("restart", "Restart…", null),
      command("shutdown","Shut Down…",null),
      {...command("lock","Lock Screen",null),group:true},
      command("logout","Log Out Joy…",null)
    ],
    "Recent Items": recent.map(n=>launch(n)),
    "Force Quit": running.map(n=>command("close:"+n,n,<X/>)),
    File: [launch("Finder","Open Finder",<Folder/>),launch("Résumé","Open Résumé",<ArrowUpRight/>),launch("Mail","Compose Message",<ArrowUpRight/>),windowItems[2]],
    View: [command("desktop","Show Desktop",<Columns2/>),launch("Launchpad","Show Applications",<LayoutGrid/>),
      {label:prefs.widgets ? "Hide Widgets" : "Show Widgets",icon:<CalendarDays/>,run:()=>update({widgets:!prefs.widgets})}],
    Go: ["Desktop","Repositories","Research","Downloads"].map(n => launch(n,n,<Folder/>)),
    Window: [...windowItems,...running.map(n => launch(n,n,n===front ? <Check/> : <Columns2/>))],
    Help: [launch("Terminal","Terminal Commands",<CircleHelp/>),launch("About","About Joy",<CircleHelp/>),launch("Messages","Ask About a Project",<CircleHelp/>)],
  };
  const chosenMenus = ["File","View","Go","Window","Help"];
  function onMenuKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target instanceof HTMLInputElement) return;
    if (!["ArrowDown","ArrowUp","Home","End"].includes(event.key)) return;
    const items = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)"));
    if (!items.length) return;
    event.preventDefault();
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    const next = event.key === "Home" ? 0 : event.key === "End" ? items.length-1 :
      (i + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
    items[next]?.focus();
  }
  function button(name: string, label: ReactNode, className = "") {
    return <button key={name} className={"os-menu-trigger "+className} aria-label={name} aria-expanded={menu===name}
      onClick={e => { trigger.current=e.currentTarget; setMenuLeft(Math.max(6,e.currentTarget.getBoundingClientRect().left)); setIsland(false); setMenu(menu===name ? "" : name); }}
      onKeyDown={e => {
        if(e.key==="ArrowDown") {
          e.preventDefault(); trigger.current=e.currentTarget; setMenuLeft(Math.max(6,e.currentTarget.getBoundingClientRect().left)); setMenu(name);
          requestAnimationFrame(()=>region.current?.querySelector<HTMLButtonElement>(".os-popover button:not(:disabled)")?.focus());
        }
      }}>{label}</button>;
  }
  const time = now?.toLocaleTimeString(undefined, { hour: "numeric", minute:"2-digit", hour12:!prefs.hour24 });
  const indiaTime = now?.toLocaleTimeString("en-IN", { timeZone:"Asia/Kolkata", hour:"numeric", minute:"2-digit", hour12:!prefs.hour24 });
  const timerText = seconds===0 ? "Focus complete" : clockText(seconds);
  const compact = (!focusMode && notice) || (deadline || seconds!==duration ? timerText : "");
  function toggleTimer() {
    if (deadline) {
      setSeconds(Math.max(0,Math.ceil((deadline-Date.now())/1000)));
      setDeadline(0);
    } else {
      const left = seconds || duration;
      setSeconds(left);
      setDeadline(Date.now()+left*1000);
    }
  }
  return <>
    <header className="os-menu-bar" ref={region} onBlur={e=>{
      if(e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setMenu("");
    }}>
      <nav aria-label="Desktop menus" className="os-menu-side">
        {button("Apple",<img src="/media/apple.webp" alt="" />)}
        {button("Application menu",<b>{front || "Finder"}</b>,"os-app-menu")}
        {chosenMenus.map(n=>button(n,n,"os-standard-menu"))}
        {button("Menus",<><span>Menus</span><ChevronDown/></>,"os-small-menu")}
      </nav>
      <nav aria-label="Desktop status" className="os-menu-side os-status-side">
        {button("Network",online?<Wifi/>:<WifiOff/>,"os-network-trigger")}
        <button className="os-menu-trigger" aria-label="Spotlight" onClick={()=>dispatch(()=>action("spotlight"))}><Search/></button>
        {button("Control Center",<SlidersHorizontal/>)}
        {button("Date and Time",<time><span className="os-date-label">{now?.toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"})} </span>{time}</time>,"os-clock-trigger")}
      </nav>
      {menu && menu!=="Control Center" && <motion.div key={menu} initial={{opacity:0,y:-4}} animate={{opacity:1,y:0}} transition={{duration:reduced?0:.14}} style={["Network","Date and Time"].includes(menu)?undefined:{left:menuLeft}} className={"os-popover "+(["Control Center","Network","Date and Time"].includes(menu)?"os-status-panel":"os-menu-panel")} data-menu={menu}
        aria-label={menu} onKeyDown={onMenuKey}>
        {menu==="Menus" && chosenMenus.map(n=><button className="os-menu-item" key={n} onClick={()=>setMenu(n)}>{n}<ChevronDown/></button>)}
        {(menus[menu] || (menu==="Application menu" ? [launch(front||"Finder","Show "+(front||"Finder")),launch("Settings","System Settings…"),...windowItems] : [])).map(item=>
          <button className={"os-menu-item"+(item.group?" separated":"")} key={item.label} disabled={item.disabled} onClick={()=>item.next?setMenu(item.next):dispatch(item.run)}>{item.icon}{item.label}{item.next && <span className="os-chevron">›</span>}</button>)}
        {(menu==="Recent Items" || menu==="Force Quit") && <><button className="os-menu-item" onClick={()=>setMenu("Apple")}>‹ Apple menu</button>{!menus[menu].length && <small>No windows to display</small>}</>}
        {menu==="Network" && <><h2>Network</h2><p className="os-network-info">{online?<Wifi/>:<WifiOff/>}{online?"Browser is online":"Browser is offline"}</p></>}
        {menu==="Date and Time" && <div className="os-notifications"><div className="os-n-head"><strong>Notification Center <b>{notifications.length}</b></strong><button disabled={!notifications.length} onClick={()=>setNotifications([])}>Clear All</button><button aria-pressed={focusMode} onClick={()=>setFocusMode(!focusMode)}>Focus</button></div>
          <AnimatePresence initial={false}>{notifications.map(n=><motion.article layout="position" key={n.id} initial={{opacity:0,y:-8}} animate={{opacity:1,y:0,height:"auto",marginTop:4,marginBottom:4,paddingTop:10,paddingBottom:10}} exit={{opacity:0,x:reduced?0:32,height:0,marginTop:0,marginBottom:0,paddingTop:0,paddingBottom:0,borderWidth:0}} style={{overflow:"hidden"}} transition={{duration:reduced?0:.22,ease:"easeOut"}}><div><strong>{n.title}</strong><small>{(now?.getTime()||n.time)-n.time<60000?"Just now":Math.floor(((now?.getTime()||n.time)-n.time)/60000)+" min ago"}</small><button aria-label={"Dismiss "+n.title} onClick={()=>setNotifications(items=>items.filter(i=>i.id!==n.id))}>×</button></div><p>{n.message}</p></motion.article>)}</AnimatePresence>
          {!notifications.length && <p className="os-n-empty">No notifications</p>}
        </div>}
      </motion.div>}
      <ControlCenter visible={menu==="Control Center"} online={online} focus={focusMode} setFocus={setFocusMode} prefs={prefs} update={update} running={running} open={n=>dispatch(()=>open(n))} locked={!!locked}/>
    </header>
    <motion.div ref={island} className={"os-island"+(islandOpen?" open":"")} initial={false}
      onPointerEnter={e=>{if(e.pointerType==='mouse')hoverIsland(true)}} onPointerLeave={()=>hoverIsland(false)}
      onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))hoverIsland(false)}}
      animate={{width:islandOpen?"min(280px, 88vw)":compact?"min(176px, 29vw)":"min(110px, 17vw)",height:islandOpen?islandHeight+26:26}} transition={reduced?{duration:0}:{duration:.38,ease:[.22,1,.36,1]}}>
      <button className="os-island-toggle" aria-label="Dynamic Island activity and focus timer" aria-expanded={islandOpen} onClick={()=>{setMenu("");setIsland(!islandOpen)}}>
        {deadline ? <Timer size={13}/> : <i className="os-live-dot"/>}{compact && <span>{compact}</span>}
      </button>
      <div className="os-island-clip" inert={!islandOpen} aria-hidden={!islandOpen}><motion.div initial={false} animate={{opacity:islandOpen?1:0,y:islandOpen?0:5}} transition={{duration:reduced?0:.2}}><div ref={islandDetail} className="os-island-detail">
        <div className="os-focus-header"><span><Timer size={13}/>Focus timer</span><strong>{timerText}</strong></div>
        <div className="os-focus-actions"><button onClick={toggleTimer}>{deadline?<Pause/>:<Play/>}{deadline?"Pause":seconds===duration||!seconds?"Start focus":"Resume"}</button>
        <button disabled={seconds===duration&&!deadline} onClick={()=>{setDeadline(0);setSeconds(duration)}} aria-label="Reset focus timer"><RotateCcw/></button></div>
        {running.length>0 && <div className="os-island-apps"><small>Open apps</small>{running.slice(-3).reverse().map(n=><button key={n} onClick={()=>dispatch(()=>open(n))}>{n}<ArrowUpRight/></button>)}</div>}
      </div></motion.div></div>
    </motion.div>
    {prefs.widgets && now && <aside className="os-widgets" aria-label="Desktop widgets">
      <CalendarWidget date={now} open={()=>open("Calendar")} />
      <button className="os-clock-widget" onClick={()=>{setMenu("Date and Time");setIsland(false);}} aria-label="Show date and time for Kolkata">
        <Globe2 size={20}/><span>Kolkata</span><strong>{indiaTime}</strong><small>India Standard Time</small>
      </button>
    </aside>}
  </>;
}
