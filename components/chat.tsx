"use client";
import {HoverSidebar} from "./hover-sidebar";
import { useEffect, useRef, useState } from "react";
import { ArrowUp, Plus, MessageCircle } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import type { Reply } from "@/lib/answer";
type Entry = Reply & { role: "you" | "assistant"; id?: string };
function AnswerReveal({text,animateReply,onRevealed}:{text:string;animateReply:boolean;onRevealed:()=>void}) {
  const reduced=useReducedMotion();
  const [reveal]=useState(animateReply);
  useEffect(()=>{onRevealed();},[]);
  const words=text.split(/(\s+)/);
  return <span className="answerReveal"><span className="chatSrOnly">{text}</span><span aria-hidden="true">{words.map((word,i)=>/^\s+$/.test(word)?word:<motion.span key={i} initial={reveal&&!reduced?{opacity:0,filter:'blur(3px)'}:false} animate={{opacity:1,filter:'blur(0px)'}} transition={{duration:reduced?0:.22,delay:reveal&&!reduced?i/2*Math.min(.025,1.8/Math.max(1,words.length/2)):0}}>{word}</motion.span>)}</span></span>;
}
type Thread = { id: string; title: string; entries: Entry[]; context: string };
const fresh = (): Thread => ({
  id: crypto.randomUUID(),
  title: "New conversation",
  entries: [],
  context: "",
});
const prompts = [
  "Tell me about Joy",
  "Where does Joy study?",
  "What experience does Joy have?",
];
export function Chat() {
  const [threads, setThreads] = useState<Thread[]>([]),
    [id, select] = useState(""),
    [input, type] = useState(""),
    [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null),
    pending = useRef(false);
  const newReplies=useRef(new Set<string>());
  useEffect(() => {
    let initial: Thread[] = [];
    try {
      const old = JSON.parse(localStorage.getItem("joyos-chat-v1") || "[]");
      if (Array.isArray(old))
        initial = old.filter(
          (t) => t && typeof t.id === "string" && Array.isArray(t.entries),
        );
    } catch {}
    if (!initial.length) initial = [fresh()];
    setThreads(initial);
    select(initial[0].id);
  }, []);
  useEffect(() => {
    if (threads.length)
      try {
        localStorage.setItem("joyos-chat-v1", JSON.stringify(threads));
      } catch {}
  }, [threads]);
  const thread = threads.find((t) => t.id === id);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [id, thread?.entries.length, busy]);
  async function send(value: string) {
    const q = value.trim();
    if (!thread || !q || pending.current) return;
    pending.current = true;
    setBusy(true);
    type("");
    const tid = id;
    const append = (entry: Entry, context?: string) => {
      entry={...entry,id:crypto.randomUUID()};
      if(entry.role==='assistant')newReplies.current.add(entry.id!);
      setThreads((ts) =>
        ts.map((t) =>
          t.id === tid
            ? {
                ...t,
                title: t.entries.length ? t.title : q.slice(0, 36),
                entries: [...t.entries, entry],
                context: context ?? t.context,
              }
            : t,
        ),
      );
    };
    append({ role: "you", text: q, links: [] });
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, context: thread.context }),
      });
      if (!res.ok) throw Error();
      const reply: Reply = await res.json();
      append(
        { ...reply, role: "assistant" },
        reply.context ?? (reply.links.length === 1 ? reply.links[0].name : ""),
      );
    } catch {
      append({
        role: "assistant",
        text: "Couldn’t reach the portfolio assistant. Reconnect and send your question again.",
        links: [],
      });
      type(q);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  return (
    <div className="chat">
      <HoverSidebar className="" label="Conversations">
        <button
          className="row" aria-label="New chat" title="New chat"
          onClick={() => {
            const t = fresh();
            setThreads((a) => [t, ...a]);
            select(t.id);
            type("");
          }}
        >
          <Plus size={16} />
          <span className="sidebarLabel">New chat</span>
        </button>
        {threads.map((t) => (
          <button
            className={"thread " + (t.id === id ? "selected" : "")}
            key={t.id} aria-label={t.title} title={t.title}
            onClick={() => {
              select(t.id);
              type("");
            }}
          >
            <MessageCircle size={17}/><span className="sidebarLabel">{t.title}</span>
          </button>
        ))}
      </HoverSidebar>
      <section>
        <div className="conversation" role="log" aria-live="polite">
          {!thread?.entries.length && (
            <div className="chatWelcome">
              <img src="/media/messages.webp" alt="" />
              <h2>Ask about Joy</h2>
              <p>
                Ask about his background, education, experience, skills, projects, or contact details. Answers use his public portfolio.
              </p>
              {prompts.map((q) => (
                <button key={q} onClick={() => send(q)}>
                  {q}
                </button>
              ))}
            </div>
          )}
          {thread?.entries.map((m, i) => (
            <article className={"bubble " + m.role} key={m.id || `${thread.id}-${i}`}>
              {m.role==='assistant'?<AnswerReveal text={m.text} animateReply={!!m.id&&newReplies.current.has(m.id)} onRevealed={()=>{if(m.id)newReplies.current.delete(m.id);}}/>:m.text}
              {m.links.length > 0 && (
                <div className="sources">
                  {m.links.map((l) => (
                    <a
                      key={l.url}
                      href={l.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {l.name} ↗
                    </a>
                  ))}
                </div>
              )}
            </article>
          ))}
          {busy && <p className="muted chatThinking" role="status">Reading Joy's portfolio<span aria-hidden="true"><i/><i/><i/></span></p>}
          <div ref={end} />
        </div>
        <form
          className="composer"
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
        >
          <MessageCircle size={18} />
          <input
            aria-label="Message"
            maxLength={800}
            placeholder="Ask about Joy..."
            value={input}
            onChange={(e) => type(e.target.value)}
          />
          <button aria-label="Send message" disabled={!input.trim() || busy}>
            <ArrowUp size={18} />
          </button>
        </form>
      </section>
    </div>
  );
}

