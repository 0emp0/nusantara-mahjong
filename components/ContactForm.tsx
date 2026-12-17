"use client";

import { useState } from "react";
import { mailtoLink, sendToWebhook, whatsappLink } from "@/lib/order-message";
import { SITE } from "@/lib/site";

export function ContactForm() {
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [handoff, setHandoff] = useState<{ wa: string | null; mail: string | null } | null>(null);

  return state === "done" && handoff ? (
    <div className="sent">
      <h2>Thanks, we’ve got the details.</h2>
      <p>If your email or WhatsApp didn’t open, use one of these to send the message:</p>
      <div className="sent-actions">
        {handoff.wa && (
          <a className="btn" href={handoff.wa} target="_blank" rel="noreferrer">
            Send on WhatsApp
          </a>
        )}
        {handoff.mail && (
          <a className="btn btn-outline" href={handoff.mail}>
            Send by email
          </a>
        )}
      </div>
    </div>
  ) : (
    <form
      className="contact-form"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const name = String(f.get("name") || "").trim();
        const contact = String(f.get("contact") || "").trim();
        const topic = String(f.get("topic") || "");
        const message = String(f.get("message") || "").trim();
        setState("sending");
        await sendToWebhook({ type: "contact", name, contact, topic, message });
        const text = `${topic}\n\n${message}\n\n${name}\n${contact}`;
        const wa = whatsappLink(text);
        const mail = mailtoLink(`${topic} — ${SITE.brand}`, text);
        setHandoff({ wa, mail });
        setState("done");
        const go = wa ?? mail;
        if (go) window.location.href = go;
      }}
    >
      <label className="field">
        <span>Your name</span>
        <input name="name" type="text" required minLength={2} autoComplete="name" />
      </label>
      <label className="field">
        <span>Email or WhatsApp number</span>
        <input name="contact" type="text" required autoComplete="email" />
      </label>
      <label className="field">
        <span>What’s it about?</span>
        <select name="topic" defaultValue="A question about the set">
          <option>A question about the set</option>
          <option>Custom tiles</option>
          <option>An order I’ve placed</option>
          <option>Wholesale or corporate gifts</option>
          <option>Something else</option>
        </select>
      </label>
      <label className="field">
        <span>Message</span>
        <textarea name="message" rows={5} required />
      </label>
      <button className="btn btn-block" type="submit" disabled={state === "sending"}>
        {state === "sending" ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
