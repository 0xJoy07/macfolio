"use client";
import {HoverSidebar} from "./hover-sidebar";

import { useState } from "react";
import {
  ArrowDownToLine, ArrowUpRight, BookOpen, ChevronLeft, ChevronRight,
  Download, FileText, Folder, Globe, GraduationCap, House, LayoutGrid,
  List, MapPin, Monitor, Search, Sprout, UserRound,
} from "lucide-react";
import { featured, profile, projectHref, repos, rice, summary, type Repo } from "@/lib/projects";
import { riceStatus } from "@/lib/research";
import "./finder.css";

const favorites = [
  { name: "Overview", icon: House },
  { name: "Repositories", icon: Folder },
  { name: "Research", icon: Sprout },
  { name: "Desktop", icon: Monitor },
  { name: "Downloads", icon: Download },
] as const;

const selectedProjects = ["Purplexity", "VibeForge", "Verifi", "Veyrix"];
const picks = selectedProjects.flatMap(name => repos.filter(repo => repo.name === name));
const locations = [
  { name: "GitHub", href: profile.github },
  { name: "LinkedIn", href: profile.linkedin },
];
type FileItem = { name: string; kind: string; target: string; subtitle?: string };
const pdf: FileItem = { name: "resume.pdf", kind: "PDF document", target: "Résumé", subtitle: "Joy Sengupta" };

function projectDescription(repo: Repo) {
  if (repo.name === "Purplexity")
    return "An AI search engine with streaming answers, built with Next.js, Bun and Hono.";
  return summary(repo);
}

export function Finder({ initial = "Overview", open }: { initial?: string; open: (name: string) => void }) {
  const [trail, setTrail] = useState([initial === "Finder" ? "Overview" : initial]);
  const [position, setPosition] = useState(0);
  const [view, setView] = useState<"list" | "icons">("list");
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState("Selected");
  const current = trail[position];
  const repo = repos.find(item => item.name === current);
  const section = repo ? "Repositories" : current;
  const folderView = ["Repositories", "Desktop", "Downloads"].includes(current);

  function visit(name: string) {
    if (name === "Résumé") { open(name); return; }
    if (name === current) return;
    setTrail([...trail.slice(0, position + 1), name]);
    setPosition(position + 1);
    setQuery("");
  }
  function move(delta: number) {
    setPosition(position + delta);
    setQuery("");
  }

  let items: FileItem[] = [];
  if (current === "Repositories") {
    items = (scope === "Selected" ? picks : repos).map(item => ({
      name: item.name, target: item.name, kind: item.language || "Repository",
      subtitle: projectDescription(item),
    }));
  } else if (current === "Downloads") items = [pdf];
  else if (current === "Desktop") items = [
    {name: "Repositories", kind: "Folder", target: "Repositories"},
    {name: "Research", kind: "Folder", target: "Research"}, pdf,
  ];
  const needle = query.trim().toLowerCase();
  const results = items.filter(item => [item.name, item.kind, item.subtitle].join(" ").toLowerCase().includes(needle));
  const study = repo && featured.find(project => project.name.toLowerCase() === repo.name.toLowerCase());
  const rootPath = ["Joy", ...(repo ? ["Repositories"] : []), current];

  return <div className="macFinder">
    <HoverSidebar className="mfSidebar" label="Finder sidebar">
      <nav aria-label="Finder favorites">
        <h2>Favorites</h2>
        {favorites.map(({ name, icon: Icon }) =>
          <button key={name} aria-label={name} title={name} aria-current={section === name ? "page" : undefined} onClick={() => visit(name)}>
            <Icon size={16} /><span className="sidebarLabel">{name}</span>
          </button>
        )}
      </nav>
      <nav aria-label="Portfolio locations">
        <h2>Locations</h2>
        {locations.map(item => <a key={item.name} aria-label={item.name} title={item.name} href={item.href} target="_blank" rel="noreferrer">
          <Globe size={15} /><span className="sidebarLabel">{item.name}</span><ArrowUpRight className="sidebarLabel" size={12} />
        </a>)}
      </nav>
    </HoverSidebar>
    <section className="mfPane">
      <header className="mfToolbar">
        <div className="mfNavControls">
          <button type="button" aria-label="Go back" title="Go back" disabled={position === 0} onClick={() => move(-1)}><ChevronLeft /></button>
          <button type="button" aria-label="Go forward" title="Go forward" disabled={position === trail.length - 1} onClick={() => move(1)}><ChevronRight /></button>
        </div>
        <strong>{current}</strong>
        {folderView && <div className="mfModes">
          <button aria-label="Icon view" title="Icon view" aria-pressed={view === "icons"} onClick={() => setView("icons")}><LayoutGrid /></button>
          <button aria-label="List view" title="List view" aria-pressed={view === "list"} onClick={() => setView("list")}><List /></button>
        </div>}
      </header>
      <div className="mfScroll" key={current}>
        {current === "Overview" && <div className="mfOverview">
          <div className="mfIdentity">
            <img src="/media/avatar.webp" alt="" width={74} height={74} />
            <div><h1>{profile.name}</h1><p>{profile.role}</p></div>
          </div>
          <p className="mfIntro">{profile.bio}</p>
          <div className="mfFacts">
            <span><MapPin />Kolkata, India</span>
            <span><GraduationCap />Narula Institute of Technology</span>
          </div>
          <h2>Explore</h2>
          <div className="mfQuickLinks">
            <button onClick={() => visit("Repositories")}><Folder /><span>Repositories<small>Selected development work</small></span><ChevronRight /></button>
            <button onClick={() => visit("Research")}><Sprout /><span>Research<small>Rice Lens evaluations</small></span><ChevronRight /></button>
            <button onClick={() => open("About")}><UserRound /><span>About Joy<small>Education, skills and experience</small></span><ChevronRight /></button>
            <button onClick={() => open("Résumé")}><FileText /><span>Résumé<small>Preview the PDF</small></span><ChevronRight /></button>
          </div>
        </div>}
        {folderView && <div className="mfDirectory">
          <div className="mfFilters">
            {current === "Repositories" && <div className="mfScope">
              {["Selected", "All"].map(value => <button aria-pressed={scope === value} key={value} onClick={() => setScope(value)}>{value}</button>)}
            </div>}
            <label className="mfSearch"><Search size={14} /><input aria-label={"Search " + current} placeholder={"Search " + current} value={query} onChange={e => setQuery(e.target.value)} /></label>
          </div>
          {view === "list" && <div className="mfLabels"><span>Name</span><span>Kind</span></div>}
          <div className={"mfFiles " + (view === "icons" ? "mfGrid" : "")}>
            {results.map(item => <button key={item.name} className="mfFile" onClick={() => visit(item.target)}>
              {item.target === "Résumé" ? <FileText className="mfPdfIcon" /> : <img src="/media/folder.webp" alt="" />}
              <span><b>{item.name}</b>{item.subtitle && <small>{item.subtitle}</small>}</span><em>{item.kind}</em>
            </button>)}
          </div>
          {!results.length && <p className="mfEmpty">No files match “{query}”.</p>}
          {results.some(item => item.target === "Résumé") && <a className="mfAction" href="/resume.pdf" download="Joy-Sengupta-Resume.pdf"><ArrowDownToLine size={15} />Download résumé</a>}
        </div>}
        {current === "Research" && <article className="mfDetail">
          <img className="mfResearchImage" src="/media/leaf.webp" alt="Rice leaf from the disease classification dataset" />
          <h1>Rice Lens</h1><p className="mfLead">Rice leaf disease classification</p>
          <p>{riceStatus}</p>
          <div className="mfActions">
            <a className="mfAction" href={projectHref(rice.name)} target="_blank" rel="noreferrer"><BookOpen size={15} />Project notes</a>
            <a className="mfAction" href={rice.url + "/tree/HEAD/docs"} target="_blank" rel="noreferrer">Research reports <ArrowUpRight size={14} /></a>
          </div>
        </article>}
        {repo && <article className="mfDetail">
          <img className="mfRepoIcon" src="/media/folder.webp" alt="" />
          <h1>{repo.name}</h1><p className="mfLead">{projectDescription(repo)}</p>
          {repo.languages.length > 0 && <p><b>Languages</b><br />{repo.languages.join(" · ")}</p>}
          {study && <><h2>Architecture</h2><p>{study.architecture}</p></>}
          <div className="mfActions">
            <a className="mfAction" href={projectHref(repo.name)} target="_blank" rel="noreferrer"><BookOpen size={15} />Project notes</a>
            <a className="mfAction" href={repo.url} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={14} /></a>
          </div>
        </article>}
      </div>
      <footer className="mfStatus"><span>{rootPath.join("  ›  ")}</span>{folderView && <span>{results.length} {results.length === 1 ? "item" : "items"}</span>}</footer>
    </section>
  </div>;
}
