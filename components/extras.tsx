"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { icons } from "./dock";
import "./extras.css";

const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const fullDate = new Intl.DateTimeFormat("en", { dateStyle: "full" });
const monthLabel = new Intl.DateTimeFormat("en", { month: "long" });

export function Calendar() {
  const today = new Date();
  const [selected, select] = useState(() => new Date(today.getFullYear(), today.getMonth(), today.getDate()));
  const year = selected.getFullYear();
  const month = selected.getMonth();
  const start = new Date(year, month, 1).getDay();
  const count = new Date(year, month + 1, 0).getDate();
  const cells = Math.ceil((start + count) / 7) * 7;
  function shiftMonth(offset: number) {
    const lastDay = new Date(year, month + offset + 1, 0).getDate();
    select(new Date(year, month + offset, Math.min(selected.getDate(), lastDay)));
  }
  return (
    <section className="extra-calendar">
      <header>
        <div><span>{year}</span><h1>{monthLabel.format(selected)}</h1></div>
        <nav aria-label="Calendar navigation">
          <button aria-label="Previous month" onClick={() => shiftMonth(-1)}><ChevronLeft size={17} /></button>
          <button onClick={() => select(new Date())}>Today</button>
          <button aria-label="Next month" onClick={() => shiftMonth(1)}><ChevronRight size={17} /></button>
        </nav>
      </header>
      <div className="extra-month">
        {weekdays.map(day => <b key={day}>{day}</b>)}
        {Array.from({ length: cells }, (_, i) => {
          const date = new Date(year, month, i - start + 1);
          const isToday = today.toDateString() === date.toDateString();
          return <button key={i} aria-label={fullDate.format(date)} aria-current={isToday ? "date" : undefined}
            data-other={date.getMonth() !== month} aria-pressed={selected.toDateString() === date.toDateString()}
            onClick={() => select(date)}><span>{date.getDate()}</span></button>;
        })}
      </div>
      <footer aria-live="polite">{fullDate.format(selected)}</footer>
    </section>
  );
}

export function Launchpad({ open }: { open: (name: string) => void }) {
  const [query, setQuery] = useState("");
  const apps = Object.keys(icons).filter(name => name !== "Launchpad" && name.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <section className="extra-launchpad" aria-label="Applications">
      <label><Search size={16} /><input aria-label="Search applications" placeholder="Search applications"
        value={query} onChange={e => setQuery(e.target.value)}
        onKeyDown={e => { if (e.key === "Enter" && apps.length === 1) open(apps[0]); }} /></label>
      <div className="extra-app-grid">{apps.map(name => <button key={name} onClick={() => open(name)}>
        <img src={"/media/" + icons[name] + ".webp"} alt="" /><span>{name}</span>
      </button>)}</div>
      {!apps.length && <p role="status">No matching applications.</p>}
    </section>
  );
}
