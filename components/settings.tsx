"use client";
import {HoverSidebar} from "./hover-sidebar";

import { useEffect, useState, type ReactNode } from "react";
import { Accessibility, Check, ChevronLeft, ChevronRight, Clock, Image as ImageIcon, Info, Monitor, Moon, PanelBottom, Search, Settings2, Sun } from "lucide-react";
import { profile, repos } from "@/lib/projects";
import "./settings.css";

export type Prefs = {
  dark: boolean;
  widgets: boolean;
  reducedMotion: boolean;
  hour24: boolean;
  wallpaper: "auto" | "day" | "night";
  magnify: boolean;
};

export const defaultPrefs: Prefs = {
  dark: false,
  widgets: true,
  reducedMotion: false,
  hour24: false,
  wallpaper: "auto",
  magnify: true,
};

const panels = [
  { name: "General", icon: Settings2, color: "#697581", terms: "system about date time" },
  { name: "Appearance", icon: Sun, color: "#4f5991", terms: "display theme light dark mode" },
  { name: "Wallpaper", icon: ImageIcon, color: "#3c876c", terms: "background photograph day night" },
  { name: "Desktop & Dock", icon: PanelBottom, color: "#386fbd", terms: "widgets magnification apps" },
  { name: "Accessibility", icon: Accessibility, color: "#276eb7", terms: "reduce motion animation movement" },
  { name: "Date & Time", icon: Clock, color: "#8053af", terms: "24 hour clock format timezone" },
  { name: "About", icon: Info, color: "#626c78", terms: "profile owner portfolio system information" },
] as const;

type Panel = (typeof panels)[number]["name"];

function resolvePanel(name?: string): Panel {
  return panels.find(p => p.name.toLowerCase() === name?.toLowerCase())?.name ?? "General";
}

function Switch({ title, description, value, onChange }: {
  title: string; description: string; value: boolean; onChange: () => void;
}) {
  return <button className="sys-row sys-toggle" role="switch" aria-label={title} aria-checked={value} onClick={onChange}>
    <span><strong>{title}</strong><small>{description}</small></span>
    <span className="sys-switch" aria-hidden="true"><i /></span>
  </button>;
}

function Action({ children, detail, onClick }: { children: ReactNode; detail?: string; onClick: () => void }) {
  return <button className="sys-row sys-action" onClick={onClick}>
    <span>{children}{detail && <small>{detail}</small>}</span><ChevronRight size={15} />
  </button>;
}

function DateSettings({ hour24, toggle }: { hour24: boolean; toggle: () => void }) {
  const [now, setNow] = useState<Date>();
  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  return <>
    <div className="sys-clock"><time>{now?.toLocaleTimeString(undefined, { hourCycle: hour24 ? "h23" : "h12" })}</time>
      <span>{now?.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</span>
    </div>
    <section className="sys-group">
      <Switch title="24-hour time" description="Use a 24-hour clock in the menu bar." value={hour24} onChange={toggle} />
      <div className="sys-row"><span>Time zone</span><span>{now && Intl.DateTimeFormat().resolvedOptions().timeZone}</span></div>
    </section>
  </>;
}

export function Settings({ prefs, update, open, initial }: {
  prefs: Prefs; update: (patch: Partial<Prefs>) => void; open: (name: string) => void; initial?: string;
}) {
  const [panel, select] = useState<Panel>(() => resolvePanel(initial));
  const [query, search] = useState("");
  const [history, setHistory] = useState<Panel[]>([]);
  useEffect(() => { select(resolvePanel(initial)); setHistory([]); search(""); }, [initial]);
  function navigate(next: Panel) {
    if (next !== panel) { setHistory(past => [...past, panel]); select(next); }
    search("");
  }
  const matches = panels.filter(p => (p.name + " " + p.terms).toLowerCase().includes(query.trim().toLowerCase()));
  return <div className="sys-settings">
    <HoverSidebar className="sys-sidebar" label="Settings categories">
      <label className="sys-search"><Search size={14} /><input type="search" placeholder="Search settings" aria-label="Search settings" value={query} onChange={e => search(e.target.value)} /></label>
      <button className="sys-profile" aria-label="About Joy" title="About Joy" onClick={() => navigate("About")}>
        <img src="/media/avatar.webp" alt="" /><span className="sidebarLabel"><strong>{profile.name}</strong><small>Portfolio owner</small></span>
      </button>
      <nav>{matches.map(({ name, icon: Icon, color }) => <button key={name} aria-label={name} title={name} aria-current={name === panel ? "page" : undefined} onClick={() => navigate(name)}>
        <i style={{ background: color }}><Icon size={14} /></i><span className="sidebarLabel">{name}</span>
      </button>)}{!matches.length && <p>No matching settings.</p>}</nav>
    </HoverSidebar>
    <section className="sys-main" aria-label={panel}>
      <header><button aria-label="Back in Settings" disabled={!history.length} onClick={() => { select(history[history.length - 1]); setHistory(history.slice(0, -1)); }}>
        <ChevronLeft size={18} /></button><h1>{panel}</h1></header>
      {panel === "General" && <>
        <div className="sys-hero"><img src="/media/settings.webp" alt="" /><h2>General</h2><p>Manage your JoyOS desktop and system information.</p></div>
        <section className="sys-group">
          <Action onClick={() => navigate("About")} detail="Desktop and portfolio details">About</Action>
          <Action onClick={() => navigate("Date & Time")} detail="Clock format and local time zone">Date &amp; Time</Action>
          <Action onClick={() => navigate("Desktop & Dock")} detail="Widgets and Dock behavior">Desktop &amp; Dock</Action>
        </section>
      </>}
      {panel === "Appearance" && <><h2 className="sys-label">Color scheme</h2>
        <div className="sys-tiles">{[false, true].map(dark => <button key={String(dark)} aria-pressed={prefs.dark === dark} onClick={() => update({ dark })}>
          <span className={"sys-preview " + (dark ? "dark" : "light")}><span className="sys-preview-window"><i /> <i /> <i /></span></span>
          <span>{dark ? <Moon size={14}/> : <Sun size={14}/>} {dark ? "Dark" : "Light"} {prefs.dark === dark && <Check size={14} />}</span>
        </button>)}</div>
      </>}
      {panel === "Wallpaper" && <><h2 className="sys-label">Desktop picture</h2><div className="sys-tiles sys-wallpapers">
        {(["auto", "day", "night"] as const).map(value => <button key={value} aria-pressed={prefs.wallpaper === value} onClick={() => update({ wallpaper: value })}>
          <span className={"sys-wallpaper " + value}><img src={"/media/" + (value === "auto" ? "day" : value) + ".webp"} alt=""/></span>
          <span>{value === "auto" ? "Match appearance" : value === "day" ? "Day" : "Night"} {prefs.wallpaper === value && <Check size={14}/>}</span>
        </button>)}</div></>}
      {panel === "Desktop & Dock" && <><h2 className="sys-label">Desktop</h2><section className="sys-group">
        <Switch title="Show widgets" description="Display widgets on the desktop." value={prefs.widgets} onChange={() => update({ widgets: !prefs.widgets })} />
      </section><h2 className="sys-label">Dock</h2><section className="sys-group">
        <Switch title="Magnification" description="Enlarge Dock icons under the pointer." value={prefs.magnify} onChange={() => update({ magnify: !prefs.magnify })} />
        <Action onClick={() => open("Launchpad")}>Open Launchpad</Action>
      </section></>}
      {panel === "Accessibility" && <><h2 className="sys-label">Motion</h2><section className="sys-group">
        <Switch title="Reduce motion" description="Limit window and Dock animations." value={prefs.reducedMotion} onChange={() => update({ reducedMotion: !prefs.reducedMotion })} />
      </section></>}
      {panel === "Date & Time" && <DateSettings hour24={prefs.hour24} toggle={() => update({ hour24: !prefs.hour24 })} />}
      {panel === "About" && <>
        <div className="sys-hero"><Monitor size={52} strokeWidth={1.3} /><h2>JoyOS</h2><p>{profile.name}’s portfolio desktop</p></div>
        <section className="sys-group"><div className="sys-row"><strong>Owner</strong><span>{profile.name}</span></div>
          <div className="sys-row"><strong>Location</strong><span>{profile.location}</span></div>
          <div className="sys-row"><strong>Public repositories</strong><span>{repos.length}</span></div>
          <Action onClick={() => open("About")}>About Joy</Action><Action onClick={() => open("Résumé")}>Open résumé</Action>
        </section>
      </>}
    </section>
  </div>;
}
