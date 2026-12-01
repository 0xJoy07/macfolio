"use client";
import {useEffect,useRef,useState,type ReactNode} from "react";
import {PanelLeft} from "lucide-react";
import "./hover-sidebar.css";

export function HoverSidebar({children,className="",label="Sidebar"}:{children:ReactNode;className?:string;label?:string}){
 const [expanded,setExpanded]=useState(false);
 const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const root=useRef<HTMLElement>(null);
 function cancel(){if(timer.current)clearTimeout(timer.current);}
 function schedule(open:boolean){cancel();timer.current=setTimeout(()=>{if(!open&&root.current?.querySelector(':focus-visible'))return;setExpanded(open)},open?220:320);}
 useEffect(()=>()=>cancel(),[]);
 return <aside ref={root} className={`hoverSidebar ${className}`} aria-label={label} data-expanded={expanded} onPointerEnter={e=>{if(e.pointerType==='mouse')schedule(true)}} onPointerLeave={()=>schedule(false)} onFocusCapture={e=>{if(!(e.target as HTMLElement).closest(".sidebarToggle")){cancel();setExpanded(true)}}} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))schedule(false)}} onKeyDown={e=>{if(e.key==='Escape'){cancel();setExpanded(false);e.stopPropagation();}}}>
 <button className="sidebarToggle" aria-label={`${expanded?'Collapse':'Expand'} ${label}`} aria-expanded={expanded} onClick={()=>{cancel();setExpanded(!expanded)}}><PanelLeft size={19}/></button>
 <div className="sidebarContents">{children}</div>
 </aside>;
}
