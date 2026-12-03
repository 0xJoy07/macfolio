"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Search, X } from "lucide-react";
import { repos } from "@/lib/projects";
import { icons } from "./dock";
import "./spotlight.css";

const scopes = ["All", "Applications", "Portfolio"] as const;
type Scope = typeof scopes[number];
type Result = {
  name: string;
  kind: "Application" | "Folder" | "Repository";
  icon: string;
  metadata: string;
};
const folders = ["Overview", "Repositories", "Research", "Desktop", "Downloads"];
const catalog: Result[] = [
  ...Object.entries(icons).filter(([name]) => !folders.includes(name)).map(([name, icon]) =>
    ({name, kind: "Application" as const, icon, metadata: ""})),
  ...folders.map(name => ({name, kind: "Folder" as const, icon: "folder", metadata: "Finder"})),
  ...repos.map(repo => ({
    name: repo.name, kind: "Repository" as const, icon: "folder",
    metadata: [repo.description, ...repo.languages, ...repo.topics].join(" ")
  }))
];
function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

export function Spotlight({open, project, dismiss}: {
  open: (name: string) => void;
  project: (name: string) => void;
  dismiss: () => void;
}) {
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState<Scope>("All");
  const [active, setActive] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();
  const reduced = useReducedMotion();
  const term = normalize(query);
  const showResults = Boolean(term) || scope !== "All";
  const results = catalog.filter(item => {
    if (scope === "Applications" && item.kind !== "Application") return false;
    if (scope === "Portfolio" && item.kind === "Application") return false;
    return normalize(item.name + " " + item.metadata).includes(term);
  }).sort((a, b) => {
    function rank(item: Result) {
      const name = normalize(item.name);
      if (name === term) return 0;
      if (name.startsWith(term)) return 1;
      return name.includes(term) ? 2 : 3;
    }
    return rank(a) - rank(b);
  });

  useEffect(() => {
    const el = dialog.current;
    el?.showModal();
    input.current?.focus();
    return () => el?.close();
  }, []);

  function launch(result: Result) {
    if (result.kind === "Repository") project(result.name);
    else open(result.name);
    dismiss();
  }
  function navigate(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || !results.length || !showResults) return;
    if (event.key === "Enter") {
      event.preventDefault();
      launch(results[active]);
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const next = (active + (event.key === "ArrowDown" ? 1 : -1) + results.length) % results.length;
      setActive(next);
      document.getElementById(listId + next)?.scrollIntoView({block: "nearest"});
    }
  }
  return <dialog className="joySpotlight" ref={dialog} aria-label="Spotlight Search"
    onCancel={event => { event.preventDefault(); dismiss(); }}
    onClick={event => { if (event.target === dialog.current) dismiss(); }}>
    <motion.section className="joySpotlight-panel" initial={{opacity: 0, scale: reduced ? 1 : .985}}
      animate={{opacity: 1, scale: 1}} transition={{duration: reduced ? 0 : .16}}>
      <div className="joySpotlight-field">
        <Search aria-hidden="true" />
        <input ref={input} role="combobox" aria-label="Spotlight Search" aria-autocomplete="list"
          aria-expanded={showResults && results.length > 0} aria-controls={listId}
          aria-activedescendant={showResults && results.length ? listId + active : undefined}
          placeholder="Spotlight Search" value={query} autoComplete="off" spellCheck={false}
          onKeyDown={navigate} onChange={e => {setQuery(e.target.value); setActive(0);}} />
        {query && <button className="joySpotlight-clear" aria-label="Clear search" onClick={() => {
          setQuery(""); setActive(0); input.current?.focus();
        }}><X size={14} /></button>}
      </div>
      <div className="joySpotlight-scopes" role="group" aria-label="Search category">
        {scopes.map(item => <button key={item} aria-pressed={scope === item} onClick={() => {
          setScope(item); setActive(0); input.current?.focus();
        }}>{item}</button>)}
      </div>
      <div className="joySpotlight-results" id={listId} role="listbox" aria-label="Search results"
        hidden={!showResults || !results.length}>
        {showResults && results.map((item, index) => <button type="button" role="option"
          tabIndex={-1} id={listId + index} key={item.kind + item.name} aria-selected={active === index}
          onPointerMove={() => setActive(index)} onClick={() => launch(item)}>
          <img src={"/media/" + item.icon + ".webp"} alt="" /><span>{item.name}</span><small>{item.kind}</small>
        </button>)}
      </div>
      {showResults && !results.length && <p className="joySpotlight-empty" role="status">No matches for “{query.trim()}”</p>}
    </motion.section>
  </dialog>;
}
