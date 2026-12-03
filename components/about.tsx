"use client";
import {motion,useReducedMotion} from "framer-motion";
import {profile, featured} from "@/lib/projects";
import "./about.css";
export function About({open}:{open:(name:string)=>void}){
  const reduced=useReducedMotion();
  return <motion.article className="joy-bio" initial="hidden" animate="shown" variants={{hidden:{},shown:{transition:{staggerChildren:reduced?0:.055}}}}>
    <motion.header variants={{hidden:{opacity:0,y:8},shown:{opacity:1,y:0}}}>
      <img alt="" src="/media/avatar.webp"/><div><small>{profile.location}</small><h1>{profile.name}</h1><p>{profile.role}</p></div>
    </motion.header>
    <section><h2>Professional profile</h2><p>Joy Sengupta develops web applications and AI services while studying computer science at Narula Institute of Technology. His work spans streaming interfaces, Python APIs, and tools that connect model outputs to verifiable sources.</p></section>
    <section><h2>Experience</h2>{profile.experience.map(job=><motion.div key={job.employer} className="joy-career" variants={{hidden:{opacity:0,x:reduced?0:-7},shown:{opacity:1,x:0}}}><small>{job.dates}</small><h3>{job.title} · {job.employer}</h3><p>{job.detail}</p></motion.div>)}</section>
    <section><h2>Education</h2><h3>{profile.education.degree}</h3><p>{profile.education.institution} · {profile.education.location}</p><small>{profile.education.dates}</small></section>
    <section><h2>Selected work</h2>{featured.map(p=><button className="bio-project" key={p.id} onClick={()=>open("Safari:"+p.name)}><strong>{p.name} ↗</strong><span>{p.desc}</span></button>)}</section>
    <section><h2>Technical skills</h2><p>{profile.skills.join(" · ")}</p></section>
    <section><h2>Languages</h2><p>{profile.languages.join(", ")}</p></section>
    <footer>{["GitHub","LinkedIn","Website"].map(n=><button key={n} onClick={()=>open("Safari:"+n)}>{n} ↗</button>)}<button onClick={()=>open("Résumé")}>Résumé PDF</button></footer>
  </motion.article>;
}
