"use client";

import { ArrowUpRight, Check } from "lucide-react";
import { FormEvent, useState } from "react";

export function ContactForm() {
  const [prepared, setPrepared] = useState(false);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "");
    const email = String(form.get("email") ?? "");
    const interest = String(form.get("interest") ?? "A private introduction");
    const message = String(form.get("message") ?? "");
    const subject = encodeURIComponent(`Insight enquiry · ${interest}`);
    const body = encodeURIComponent(
      `Hello Insight,\n\nMy name is ${name} (${email}).\n\nI am interested in: ${interest}\n\n${message}\n\nSent from the Insight concept website.`,
    );
    setPrepared(true);
    window.location.href = `mailto:hello@insight.estate?subject=${subject}&body=${body}`;
  };

  return (
    <form className="contact-form" onSubmit={submit}>
      <div className="form-row">
        <label>
          <span>Your name</span>
          <input name="name" type="text" autoComplete="name" required />
        </label>
        <label>
          <span>Email address</span>
          <input
            name="email"
            type="email"
            autoComplete="email"
            spellCheck={false}
            required
          />
        </label>
      </div>
      <label>
        <span>I am looking for</span>
        <select name="interest" autoComplete="off" defaultValue="A primary home">
          <option>A primary home</option>
          <option>A coastal retreat</option>
          <option>An investment property</option>
          <option>Architecture advisory</option>
          <option>A private introduction</option>
        </select>
      </label>
      <label>
        <span>What would make it feel right?</span>
        <textarea
          name="message"
          rows={5}
          placeholder="Example: quiet mornings, sea light, and a move next spring…"
          required
        />
      </label>
      <div className="form-submit-row">
        <button className="button primary" type="submit">
          Prepare email <ArrowUpRight size={18} />
        </button>
        <p className="form-helper" aria-live="polite">
          {prepared ? (
            <>
              <Check size={16} /> Your email app should now open.
            </>
          ) : (
            "No backend: this safely opens your email app with the enquiry prepared."
          )}
        </p>
      </div>
    </form>
  );
}
