"use client";
import {useState} from "react";
import {profile} from "@/lib/projects";
export function Mail() {
  const [status, set] = useState(""),
    [sending, busy] = useState(false);
  return (
    <form
      className="paper mail"
      onSubmit={async (e) => {
        e.preventDefault();
        if (sending) return;
        const form = e.currentTarget;
        busy(true);
        try {
          const r = await fetch("/api/contact", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(Object.fromEntries(new FormData(form))),
          });
          if (!r.ok) throw Error();
          form.reset();
          set("Message sent.");
        } catch {
          set(
            "Delivery is unavailable. Your draft is still here. You can also contact Joy on LinkedIn.",
          );
        } finally {
          busy(false);
        }
      }}
    >
      <h1>New message</h1>
      <p>
        To <strong>Joy Sengupta</strong>
      </p>
      <label>
        Your name
        <input name="name" required autoComplete="name" maxLength={80} />
      </label>
      <label>
        Reply-to email
        <input name="email" type="email" required autoComplete="email" />
      </label>
      <label>
        Message
        <textarea name="message" rows={5} required maxLength={3000} />
      </label>
      <button className="primary" disabled={sending}>
        {sending ? "Sending…" : "Send message"}
      </button>
      <p role="status">{status}</p>
      {status.includes("unavailable") && (
        <a href={profile.linkedin}>Open LinkedIn ↗</a>
      )}
    </form>
  );
}
export function Timeline() {
  return <article className="paper"><h1>Career timeline</h1>{profile.timeline.map(entry=><p className="noteLine" key={entry}>{entry}</p>)}</article>;
}
