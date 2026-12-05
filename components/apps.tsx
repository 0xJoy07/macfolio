"use client";
import {useRef, useState} from "react";
import {profile} from "@/lib/projects";
import DartSendButton from "@/components/ui/dart-send-button";
export function Mail() {
 const formRef = useRef<HTMLFormElement>(null);
  const [status, set] = useState(""),
    [sending, busy] = useState(false);
  const send = async () => {
 const form = formRef.current;
 if (!form || sending || !form.reportValidity()) return false;
 set("");
 busy(true);
        try {
          const r = await fetch("/api/contact", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(Object.fromEntries(new FormData(form))),
          });
          if (!r.ok) throw Error();
          form.reset();
          return true;
        } catch {
          set(
            "Delivery is unavailable. Your draft is still here. You can also contact Joy on LinkedIn.",
          );
          return false;
        } finally {
          busy(false);
        }
  };
 return (<form ref={formRef} className="paper mail" onSubmit={e => e.preventDefault()}>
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
      <DartSendButton onSend={send} />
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
