"use client";

import { ArrowRight, Check, LoaderCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { FEEDBACK_ABOUT, FEEDBACK_TYPES } from "./data";
import { scrollToElement } from "./scroll";

type Fields = {
  kind: string;
  about: string[];
  joined: string;
  message: string;
  name: string;
  phone: string;
  share: boolean;
};
type Errors = Partial<Record<keyof Fields, string>>;

const EMPTY: Fields = { kind: "", about: [], joined: "", message: "", name: "", phone: "", share: false };
const ORDER: (keyof Fields)[] = ["kind", "about", "joined", "message", "phone"];
const MAX = 2000;

function check(f: Fields): Errors {
  const e: Errors = {};
  if (!f.kind) e.kind = "Choose one.";
  if (!f.about.length) e.about = "Choose at least one.";
  if (!f.joined) e.joined = "Choose one.";
  if (f.message.trim().length < 3) e.message = "Tell us a little more.";
  const digits = f.phone.replace(/\D/g, "");
  if (digits && digits.length < 10) e.phone = "That number looks too short.";
  return e;
}

function Chips({
  name,
  label,
  hint,
  options,
  value,
  multiple = false,
  error,
  onChange,
}: {
  name: keyof Fields;
  label: string;
  hint?: string;
  options: string[];
  value: string | string[];
  multiple?: boolean;
  error?: string;
  onChange: (v: string) => void;
}) {
  const picked = (o: string) => (Array.isArray(value) ? value.includes(o) : value === o);
  return (
    <fieldset className="tfc-field tfc-field-wide" data-field={name} aria-invalid={!!error} aria-describedby={error ? `fb-${name}-error` : undefined}>
      <legend>
        {label}
        {hint && <small> {hint}</small>}
      </legend>
      <div className="tfc-chips">
        {options.map((o) => (
          <label key={o} className="tfc-chip">
            <input type={multiple ? "checkbox" : "radio"} name={`fb-${name}`} value={o} checked={picked(o)} onChange={() => onChange(o)} />
            <span>
              {multiple && <Check size={14} strokeWidth={3} aria-hidden />}
              {o}
            </span>
          </label>
        ))}
      </div>
      {error && (
        <p className="tfc-error" id={`fb-${name}-error`}>
          {error}
        </p>
      )}
    </fieldset>
  );
}

/** TFC feedback: observations, suggestions and appreciation. Anonymous unless they add a name. */
export default function Feedback() {
  const [f, setF] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [tried, setTried] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "failed">("idle");
  const [sent, setSent] = useState<string | null>(null);
  const [ready, setReady] = useState<boolean | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const trap = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/tfc-feedback", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setReady(Boolean(d?.ready)))
      .catch(() => setReady(true));
  }, []);

  const set = <K extends keyof Fields>(key: K, v: Fields[K]) => {
    const next = { ...f, [key]: v };
    setF(next);
    if (tried) setErrors(check(next));
  };
  const toggleAbout = (o: string) => set("about", f.about.includes(o) ? f.about.filter((x) => x !== o) : [...f.about, o]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (state === "sending") return;
    setTried(true);
    const found = check(f);
    setErrors(found);
    const first = ORDER.find((k) => found[k]);
    if (first) {
      const el = form.current?.querySelector<HTMLElement>(`[data-field="${first}"]`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      el?.querySelector<HTMLElement>("input, textarea")?.focus({ preventScroll: true });
      return;
    }
    setState("sending");
    try {
      const res = await fetch("/api/tfc-feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...f, share: f.kind === "Appreciation" && f.share, website: trap.current?.value ?? "" }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) throw new Error(data?.error || "Failed");
      const box = form.current?.closest<HTMLElement>(".tfc-topic");
      setSent(f.kind);
      setF(EMPTY);
      if (box) requestAnimationFrame(() => scrollToElement(box));
      setTried(false);
      setState("idle");
    } catch {
      setState("failed");
    }
  };

  if (sent)
    return (
      <div className="tfc-registered" role="status">
        <span className="tfc-registered-tick" aria-hidden>
          <Check size={30} strokeWidth={3} />
        </span>
        <h3>Thank you.</h3>
        <p>
          {sent === "Appreciation"
            ? "We'll pass this on. It means a lot to the people who served."
            : "The TFC team reads every one, and it will help shape the next convention."}
        </p>
        <div className="tfc-registered-links">
          <button type="button" onClick={() => setSent(null)}>
            Share something else
          </button>
        </div>
      </div>
    );

  if (ready === null) return <p className="tfc-note tfc-form-wait">One moment…</p>;
  if (!ready)
    return (
      <div className="tfc-registered">
        <h3>Feedback opens very soon.</h3>
        <p>Check back shortly.</p>
      </div>
    );

  return (
    <form ref={form} className="tfc-form" onSubmit={submit} noValidate>
      <p className="tfc-form-intro">You don&rsquo;t have to give your name. Only the TFC team sees what you write.</p>
      <div className="tfc-form-grid">
        <fieldset className="tfc-field tfc-field-wide" data-field="kind" aria-invalid={!!errors.kind} aria-describedby={errors.kind ? "fb-kind-error" : undefined}>
          <legend>What would you like to share?</legend>
          <div className="tfc-kinds">
            {FEEDBACK_TYPES.map((t) => (
              <label key={t.title} className="tfc-kind">
                <input type="radio" name="fb-kind" value={t.title} checked={f.kind === t.title} onChange={() => set("kind", t.title)} />
                <span>
                  <b>{t.title}</b>
                  <small>{t.hint}</small>
                </span>
              </label>
            ))}
          </div>
          {errors.kind && (
            <p className="tfc-error" id="fb-kind-error">
              {errors.kind}
            </p>
          )}
        </fieldset>
        <Chips name="about" label="What is it about?" hint="Choose all that apply" options={FEEDBACK_ABOUT} value={f.about} multiple error={errors.about} onChange={toggleAbout} />
        <Chips name="joined" label="How did you join TFC?" options={["In person", "Online", "Both"]} value={f.joined} error={errors.joined} onChange={(v) => set("joined", v)} />
        <label className="tfc-field tfc-field-wide" data-field="message">
          <span className="tfc-reg-label">
            {f.kind === "Appreciation" ? "What are you thankful for?" : f.kind === "Suggestion" ? "What's your idea?" : f.kind === "Observation" ? "What did you notice?" : "Your feedback"}
          </span>
          <textarea
            name="message"
            value={f.message}
            maxLength={MAX}
            rows={5}
            onChange={(e) => set("message", e.target.value)}
            aria-invalid={!!errors.message}
            aria-describedby={errors.message ? "fb-message-error" : undefined}
            placeholder={f.kind === "Appreciation" ? "Name a person, a team or a moment if you like" : "Say it the way you'd say it to a friend"}
          />
          <span className="tfc-count" aria-hidden>
            {f.message.length > MAX - 300 ? `${MAX - f.message.length} left` : ""}
          </span>
          {errors.message && (
            <p className="tfc-error" id="fb-message-error">
              {errors.message}
            </p>
          )}
        </label>
        <label className="tfc-field" data-field="name">
          <span className="tfc-reg-label">
            Your name <small>Optional</small>
          </span>
          <input name="name" value={f.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" placeholder="Leave blank to stay anonymous" />
        </label>
        <label className="tfc-field" data-field="phone">
          <span className="tfc-reg-label">
            Phone <small>Optional, if you&rsquo;d like a reply</small>
          </span>
          <input
            name="phone"
            value={f.phone}
            onChange={(e) => set("phone", e.target.value)}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="080…"
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? "fb-phone-error" : undefined}
          />
          {errors.phone && (
            <p className="tfc-error" id="fb-phone-error">
              {errors.phone}
            </p>
          )}
        </label>
        {f.kind === "Appreciation" && (
          <label className="tfc-consent tfc-field-wide">
            <input type="checkbox" checked={f.share} onChange={(e) => set("share", e.target.checked)} />
            <span>
              <Check size={14} strokeWidth={3} aria-hidden />
            </span>
            <em>
              TFC can share this publicly.{" "}
              <small>{f.name.trim() ? "We'll use your first name only." : "It will be shared without a name."}</small>
            </em>
          </label>
        )}
      </div>
      <input ref={trap} type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="tfc-trap" />
      <div className="tfc-form-end">
        <button type="submit" className="tfc-submit" disabled={state === "sending"}>
          {state === "sending" ? (
            <>
              <LoaderCircle size={18} className="tfc-spin" aria-hidden /> Sending…
            </>
          ) : (
            <>
              Send feedback <ArrowRight size={18} aria-hidden />
            </>
          )}
        </button>
        {state === "failed" && (
          <p className="tfc-error" role="alert">
            That didn&rsquo;t go through. Check your connection and try again.
          </p>
        )}
      </div>
    </form>
  );
}
