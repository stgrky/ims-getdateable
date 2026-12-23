"use client";

import { useState, type FormEvent } from "react";

import { composeContact, parseContact } from "@/lib/contact";

type State =
  | { step: "editing"; error?: string; mailto?: string }
  | { step: "sending" }
  | { step: "sent" }
  | { step: "handed-off"; mailto: string };

export function ContactForm({
  email,
  canSend,
  joinList,
}: {
  email: string;
  /** False until email delivery is set up; the form then opens the mail app. */
  canSend: boolean;
  joinList: boolean;
}) {
  const [state, setState] = useState<State>({ step: "editing" });

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const values = { ...Object.fromEntries(form), joinList: form.has("joinList") };
    const parsed = parseContact(values);
    if (typeof parsed === "string") return setState({ step: "editing", error: parsed });

    const { subject, text } = composeContact(parsed);
    const mailto = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    if (!canSend) {
      window.location.href = mailto;
      return setState({ step: "handed-off", mailto });
    }

    setState({ step: "sending" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (res.ok) return setState({ step: "sent" });
      const { error } = await res.json().catch(() => ({ error: "" }));
      setState({
        step: "editing",
        error: error || "Your message didn't send.",
        mailto: res.status === 400 ? undefined : mailto,
      });
    } catch {
      setState({ step: "editing", error: "Your message didn't send.", mailto });
    }
  }

  if (state.step === "sent") {
    return (
      <div role="status" className="rounded-2xl bg-sky p-8 sm:p-10">
        <h2 className="display-2">Message sent.</h2>
        <p className="mt-4 text-lg">Thank you. Every message is read by one of us.</p>
      </div>
    );
  }

  const label = "mb-2 block text-base font-semibold";
  return (
    <form onSubmit={submit} className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className={label}>Name</label>
          <input id="name" name="name" required autoComplete="name" maxLength={120} className="field" />
        </div>
        <div>
          <label htmlFor="email" className={label}>Email</label>
          <input id="email" name="email" type="email" required autoComplete="email" maxLength={200} className="field" />
        </div>
      </div>
      <div>
        <label htmlFor="phone" className={label}>
          Phone <span className="font-normal text-slate">(optional)</span>
        </label>
        <input id="phone" name="phone" type="tel" autoComplete="tel" maxLength={40} className="field" />
      </div>
      <div>
        <label htmlFor="message" className={label}>What&apos;s on your mind?</label>
        <textarea id="message" name="message" rows={6} maxLength={5000} required={!joinList} className="field resize-y" />
      </div>
      <label className="flex min-h-11 items-center gap-3">
        <input type="checkbox" name="joinList" defaultChecked={joinList} className="h-5 w-5 accent-[#c43400]" />
        Email me about new episodes
      </label>
      <div hidden>
        <label htmlFor="company">Leave this empty</label>
        <input id="company" name="company" tabIndex={-1} autoComplete="off" />
      </div>
      <button type="submit" disabled={state.step === "sending"} className="btn btn-orange disabled:opacity-60">
        {state.step === "sending" ? "Sending" : canSend ? "Send message" : "Continue in your email app"}
      </button>
      <div role="status">
        {state.step === "handed-off" ? (
          <p className="rounded-xl bg-sky p-5">
            Your message is ready in your email app. Press send there to finish. Nothing opened?{" "}
            <a href={state.mailto} className="text-link">Try again</a> or write to{" "}
            <strong>{email}</strong>.
          </p>
        ) : null}
        {state.step === "editing" && state.error ? (
          <p className="rounded-xl bg-peach p-5">
            {state.error}{" "}
            {state.mailto ? <a href={state.mailto} className="text-link">Send it by email instead</a> : null}
          </p>
        ) : null}
      </div>
    </form>
  );
}
