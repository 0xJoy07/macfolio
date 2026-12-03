"use client";
import { useState, useRef, useEffect, type FormEvent } from "react";
import { ChevronLeft, ChevronRight, Compass, ExternalLink, Globe, House, LockKeyhole } from "lucide-react";
import { profile, repos, featured } from "@/lib/projects";


const bookmarks = [{name:"GitHub",url:profile.github},{name:"LinkedIn",url:profile.linkedin},{name:"Website",url:profile.website}];
const normal = (text:string) => text.toLowerCase().replace(/\/$/,"");
const bookmarkFor = (name:string) => bookmarks.find(b=>normal(b.name)===normal(name)||normal(b.url)===normal(name));
function externalSite(address:string) {
  try {
    const host=new URL(address).hostname.toLowerCase();
    if(host==="github.com"||host.endsWith(".github.com")) return "GitHub";
    if(host==="linkedin.com"||host.endsWith(".linkedin.com")) return "LinkedIn";
  } catch { /* The start page has no URL. */ }
  return "";
}
export function Safari({ initial = "", serial=0 }: { initial?: string; serial?:number }) {
  const [history, setHistory] = useState([initial]);
  const [cursor, setCursor] = useState(0);
  const page = history[cursor];
  const repo = repos.find(r => r.name.toLowerCase() === page.toLowerCase());
  const bookmark = bookmarkFor(page);
  const address = (name: string) => bookmarkFor(name)?.url || repos.find(r=>r.name.toLowerCase()===name.toLowerCase())?.url || (/^https?:\/\//i.test(name) ? name : "");
  const embeddedUrl = address(page);
  const external = externalSite(embeddedUrl);
  const [field, setField] = useState(address(initial));
  const [error, setError] = useState("");
  function navigate(name: string) {
    if (name !== page) {
      setHistory([...history.slice(0, cursor + 1), name]);
      setCursor(cursor + 1);
    }
    setField(address(name));
    setError("");
  }
  const lastRequest = useRef(serial);
  useEffect(() => {
    if (lastRequest.current !== serial) { lastRequest.current=serial; navigate(initial); }
  }, [serial,initial]);
  function step(offset: number) {
    setCursor(cursor + offset);
    setField(address(history[cursor + offset]));
    setError("");
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    const input = field.trim();
    if (!input || input === "joyos.local") return navigate("");
    const favorite = bookmarkFor(input);
    if (favorite) return navigate(favorite.url);
    const slug = input.replace(/^(?:https?:\/\/)?joyos\.local\/projects\//i, "");
    const result = repos.find(r => r.name.toLowerCase() === slug.toLowerCase());
    if (result) return navigate(result.name);
    try {
      if (/^(?:https?:\/\/)?joyos\.local(?:\/|$)/i.test(input)) throw Error();
      const url = new URL(input.includes("://") ? input : "https://" + input);
      if (!["http:", "https:"].includes(url.protocol) || !url.hostname.includes(".") || /\s/.test(input)) throw Error();
      navigate(url.href);
      setError("");
    } catch {
      setError("Enter a repository name or a web address.");
    }
  }

  return <div className="safariApp"><form className="safariBar" onSubmit={submit}>
    <button type="button" aria-label="Back" disabled={!cursor} onClick={() => step(-1)}><ChevronLeft /></button>
    <button type="button" aria-label="Forward" disabled={cursor >= history.length-1} onClick={() => step(1)}><ChevronRight /></button>
    <button type="button" aria-label="Start page" onClick={() => navigate("")}><House /></button>
    <label><LockKeyhole size={13}/><input aria-label="Website address or repository" value={field} onChange={e=>setField(e.target.value)} placeholder="Enter a website or repository name" /></label>
    {embeddedUrl && <a href={embeddedUrl} target="_blank" rel="noreferrer" aria-label="Open current website in new tab" title="Open in new tab if this site blocks embedding"><ExternalLink size={16}/></a>}
  </form>
  {error && <p role="status">{error}</p>}
  {external ? <div className="safariExternal"><div><Compass size={48} strokeWidth={1.3}/><h1>Open {external}</h1><p>This website doesn’t allow pages to be embedded. Open the live page in a new browser tab.</p><a className="safariExternalButton" href={embeddedUrl} target="_blank" rel="noopener noreferrer">Continue to {external}<ExternalLink size={16}/></a><small>{embeddedUrl}</small></div></div> : embeddedUrl ? <iframe className="safariEmbed" key={embeddedUrl} src={embeddedUrl} title={bookmark?.name || repo?.name || "Website"} referrerPolicy="strict-origin-when-cross-origin" sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads" allow="fullscreen"/> : <div className="safariPage"><><Compass size={28}/><h1>Start Page</h1><h2>Favorites</h2><div className="safariFavorites">
    {bookmarks.map(b=><button key={b.name} onClick={()=>navigate(b.url)}><Globe/>{b.name}</button>)}
    </div><h2>Project bookmarks</h2><div className="safariFavorites">{[...featured.map(p=>p.name),"rice-lens"].map(name=><button key={name} onClick={()=>navigate(name)}><img alt="" src="/media/folder.webp"/>{name}</button>)}</div></></div>}
  </div>;
}
