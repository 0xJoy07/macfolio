"use client";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { profile, projectHref, repos, summary } from "@/lib/projects";
import { riceStatus } from "@/lib/research";
import { icons } from "./dock";
import "./terminal.css";

const home = "/Users/joy";
const aliases: Record<string, string> = {
  projects: "Repositories", chat: "Messages", research: "Research",
  about: "About", resume: "Résumé", mail: "Mail",
};
const commands = [
  ["help", "Show this command guide"],
  ["ls [path]", "List files or folders"],
  ["cd [folder]", "Change folder; use .. or ~"],
  ["pwd", "Print the current folder"],
  ["cat <file>", "Read a text file"],
  ["open <name or path>", "Open an app, folder or file; github and linkedin open in Safari"],
  ["apps", "List available apps"],
  ["whoami", "Show Joy’s profile"],
  ["history", "List previous commands"],
  ["clear", "Clear the screen"],
  ["projects · chat · research · about · resume · mail", "Open a portfolio shortcut"],
];

type FileEntry = { folder?: boolean; app?: string; text?: string; href?: string };
const files = new Map<string, FileEntry>();
function folder(path: string, app = "Finder") { files.set(path, { folder: true, app }); }
folder("/");
folder("/Users");
folder(home);
for (const name of ["Desktop", "Downloads", "Research", "Repositories"])
  folder(home + "/" + name, name);
files.set(home + "/about.txt", { text: profile.bio, app: "About" });
files.set(home + "/skills.txt", { text: profile.skills.join(", ") });
for (const name of ["Desktop", "Downloads"])
  files.set(home + "/" + name + "/resume.pdf", { app: "Résumé" });

const appNames = Object.keys(icons);
const publicProfiles = new Map([["github", profile.github], ["linkedin", profile.linkedin]]);
const unavailable = new Set("sudo brew apt npm npx node python python3 pip git curl wget bash sh zsh ssh nano vim touch mkdir rmdir rm mv cp chmod chown ps kill top ping man find grep echo".split(" "));
const selectedProjects = ["Purplexity", "VibeForge", "Veyrix", "Verifi"];
for (const repo of repos) {
  const research = repo.name === "rice-lens";
  if (!research && !selectedProjects.includes(repo.name)) continue;
  const path = home + (research ? "/Research/" : "/Repositories/") + repo.name;
  files.set(path, { folder: true, href: projectHref(repo.name) });
  files.set(path + "/README.md", { text: repo.readme || summary(repo) });
  if (research) files.set(path + "/status.txt", { text: riceStatus });
}

function resolvePath(cwd: string, rawPath: string): {path: string; file?: FileEntry; error?: string} {
  let path = rawPath.trim();
  if (path === "~" || path.startsWith("~/")) path = home + path.slice(1);
  if (!path.startsWith("/")) path = cwd + "/" + path;
  let current = "/";
  for (const part of path.split("/")) {
    if (!part) continue;
    if (!files.get(current)?.folder)
      return {path: current, error: "Not a directory: " + current};
    if (part === "..") {
      current = current.slice(0, current.lastIndexOf("/")) || "/";
    } else if (part !== ".") {
      const next = (current === "/" ? "/" : current + "/") + part;
      const match = [...files.keys()].find(key => key.toLowerCase() === next.toLowerCase());
      if (!match) return {path: next, error: "No such file or directory: " + next + ". Try ls " + displayPath(current) + "."};
      current = match;
    }
  }
  const file = files.get(current);
  if (path.endsWith("/") && !file?.folder) return {path:current, error:"Not a directory: " + current};
  return {path:current,file};
}

function children(path: string) {
  const prefix = path === "/" ? "/" : path + "/";
  return [...files.entries()].flatMap(([key, entry]) => {
    const name = key.slice(prefix.length);
    return key.startsWith(prefix) && name && !name.includes("/")
      ? [name + (entry.folder ? "/" : "")] : [];
  });
}

const displayPath = (path: string) => path === home || path.startsWith(home + "/") ? "~" + path.slice(home.length) : path;
const helpText = commands.map(([name, help]) => name + "  —  " + help).join("\n");
type Line = { prompt: string; input: string; output: string };

export function Terminal({ open }: { open: (name: string) => void }) {
  const [cwd, setCwd] = useState(home);
  const [lines, setLines] = useState<Line[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [index, setIndex] = useState<number | null>(null);
  const [value, setValue] = useState("");
  const [showGuide, setShowGuide] = useState(true);
  const draft = useRef("");
  const screen = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (lines.length && screen.current) screen.current.scrollTop = screen.current.scrollHeight;
  }, [lines]);

  function run(line: string) {
    const match = line.trim().match(/^(\S+)(?:\s+([\s\S]*))?$/);
    if (!match) return;
    const command = match[1].toLowerCase();
    const rawArg = match[2] || "";
    const quoted = /^"[^"]*"$|^'[^']*'$/.test(rawArg);
    const arg = quoted ? rawArg.slice(1, -1) : rawArg;
    const {path, file, error} = resolvePath(cwd, arg || (command === "cd" ? "~" : "."));
    const nextHistory = [...history, line];
    setHistory(nextHistory);
    setValue("");
    setIndex(null);
    let output = "";
    const launch = (name: string) => { open(name); output = "Opened " + name; };
    const takesPath = ["open","cd","cat","ls"].includes(command);
    if (unavailable.has(command)) {
      output = command + " is unavailable in this portfolio terminal. Type help for supported commands.";
    } else if (![...commands.map(([usage]) => usage.split(" ")[0]), ...Object.keys(aliases)].includes(command)) {
      output = "Unknown command: " + command + ". Type help for supported commands.";
    } else if (arg && !takesPath) {
      output = command + " takes no arguments. Try " + command + ".";
    } else if (/^["']/.test(rawArg) && !quoted) {
      output = "Expected one argument with matching quotes. Try " + command + ' "path".';
    } else if (!quoted && arg.startsWith("-")) {
      output = "Unsupported option: " + arg + ". Type help for supported syntax.";
    } else if (!quoted && /\s/.test(arg)) {
      output = command + " accepts one path or name. Put names containing spaces in quotes.";
    } else if (Object.hasOwn(aliases, command)) {
      launch(aliases[command]);
    } else switch (command) {
      case "help": output = helpText; break;
      case "pwd": output = cwd; break;
      case "whoami": output = profile.name + " · " + profile.location + "\n" + profile.bio; break;
      case "apps": output = appNames.join("   "); break;
      case "history": output = nextHistory.map((c, i) => (i + 1) + "  " + c).join("\n"); break;
      case "clear": setLines([]); setShowGuide(false); return;
      case "ls":
        output = error || (file?.folder ? children(path).join("   ") || "(empty)" : path.split("/").at(-1)!);
        break;
      case "cd":
        if (file?.folder && path) setCwd(path);
        else output = error || "Not a directory: " + arg;
        break;
      case "cat":
        if (!arg) output = "Usage: cat <file>";
        else if (file?.text !== undefined) output = file.text;
        else output = error || (file?.folder ? "Is a directory: " + arg + ". Try ls " + arg + "." : "This file requires a viewer. Try open " + arg + ".");
        break;
      case "open": {
        const app = appNames.find(name => name.toLowerCase() === arg.toLowerCase());
        const profileUrl = publicProfiles.get(arg.toLowerCase()) || [...publicProfiles.values()].find(url => url===arg);
        if (!arg) output = "Usage: open <app or path>";
        else if (profileUrl) {open("Safari:"+profileUrl); output="Opened profile in Safari.";}
        else if (app) launch(app);
        else if (file?.app) launch(file.app);
        else if (file?.href) window.location.assign(file.href);
        else if (file?.text !== undefined) output = file.text;
        else if (/[/.~]/.test(arg)) output = error || "Cannot open: " + arg;
        else output = "No app or entry named " + arg + ". Type apps for applications or ls for this folder.";
        break;
      }
    }
    setLines(items => [...items, { prompt: displayPath(cwd), input: line, output }]);
  }

  function keyboard(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      if (!history.length) return;
      event.preventDefault();
      if (index === null) draft.current = value;
      const direction = event.key === "ArrowUp" ? -1 : 1;
      const next = Math.max(0, Math.min(history.length, (index ?? history.length) + direction));
      setIndex(next === history.length ? null : next);
      setValue(history[next] ?? draft.current);
    } else if (event.ctrlKey && event.key.toLowerCase() === "l") {
      event.preventDefault();
      setLines([]); setShowGuide(false);
    }
  }

  return <div className="shell-terminal">
    <header className="shell-path"><span aria-hidden="true">⌘</span> joy@joyos <span>/</span> {displayPath(cwd)}</header>
    <div className="shell-scroll" ref={screen}>
      {showGuide && <section className="shell-guide">
        <h2>Command guide</h2>
        <dl>{commands.map(([name, help]) => <div key={name}><dt>{name}</dt><dd>{help}</dd></div>)}</dl>
      </section>}
      <div role="log" aria-live="polite">{lines.map((line, i) => <div className="shell-entry" key={i}>
        <div><span className="shell-prompt">joy {line.prompt} % </span>{line.input}</div>
        {line.output && <pre>{line.output}</pre>}
      </div>)}</div>
      <form className="shell-command" onSubmit={e => { e.preventDefault(); run(value); }}>
        <label htmlFor="joy-shell-input" className="shell-prompt">joy {displayPath(cwd)} %</label>
        <input id="joy-shell-input" aria-label="Terminal command" autoFocus autoComplete="off" autoCapitalize="off" spellCheck={false} value={value}
          onKeyDown={keyboard} onChange={e => {setValue(e.target.value); setIndex(null);}} />
      </form>
    </div>
  </div>;
}
