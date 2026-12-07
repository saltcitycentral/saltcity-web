"use client";

import { ArrowRight, Check, LoaderCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AGE_RANGES, EVENT, HEARD_VIA, LINKS } from "./data";
import { scrollToElement } from "./scroll";

const DONE_KEY = "tfc26-registered";

type Fields = {
  fullName: string;
  phone: string;
  email: string;
  location: string;
  gender: string;
  ageRange: string;
  attending: string;
  firstTime: string;
  heardVia: string[];
  heardOther: string;
};
type Errors = Partial<Record<keyof Fields, string>>;

const EMPTY: Fields = {
  fullName: "",
  phone: "",
  email: "",
  location: "",
  gender: "",
  ageRange: "",
  attending: "",
  firstTime: "",
  heardVia: [],
  heardOther: "",
};

/** Field order, so the first problem gets the focus. */
const ORDER: (keyof Fields)[] = ["fullName", "phone", "email", "location", "gender", "ageRange", "attending", "firstTime", "heardVia", "heardOther"];

function check(f: Fields): Errors {
  const e: Errors = {};
  if (f.fullName.trim().split(/\s+/).filter(Boolean).length < 2) e.fullName = "Your first and last name, please.";
  if (f.phone.replace(/\D/g, "").length < 10) e.phone = "A phone number we can reach you on.";
  if (f.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = "That email doesn't look right.";
  if (f.location.trim().length < 2) e.location = "The area you're coming from.";
  if (!f.gender) e.gender = "Choose one.";
  if (!f.ageRange) e.ageRange = "Choose one.";
  if (!f.attending) e.attending = "Choose one.";
  if (!f.firstTime) e.firstTime = "Choose one.";
  if (!f.heardVia.length) e.heardVia = "Choose at least one.";
  if (f.heardVia.includes("Other") && !f.heardOther.trim()) e.heardOther = "Tell us where.";
  return e;
}

/** A row of pill choices; real radio buttons or checkboxes underneath. */
function Choices({
  name,
  label,
  options,
  value,
  multiple = false,
  error,
  onChange,
}: {
  name: keyof Fields;
  label: string;
  options: string[];
  value: string | string[];
  multiple?: boolean;
  error?: string;
  onChange: (v: string) => void;
}) {
  const picked = (o: string) => (Array.isArray(value) ? value.includes(o) : value === o);
  return (
    <fieldset className="tfc-field tfc-field-wide" data-field={name} aria-invalid={!!error} aria-describedby={error ? `${name}-error` : undefined}>
      <legend>
        {label}
        {multiple && <small> Choose all that apply</small>}
      </legend>
      <div className="tfc-chips">
        {options.map((o) => (
          <label key={o} className="tfc-chip">
            <input type={multiple ? "checkbox" : "radio"} name={name} value={o} checked={picked(o)} onChange={() => onChange(o)} />
            <span>
              {multiple && <Check size={14} strokeWidth={3} aria-hidden />}
              {o}
            </span>
          </label>
        ))}
      </div>
      {error && (
        <p className="tfc-error" id={`${name}-error`}>
          {error}
        </p>
      )}
    </fieldset>
  );
}

function Text({
  name,
  label,
  hint,
  value,
  error,
  onChange,
  ...input
}: {
  name: keyof Fields;
  label: string;
  hint?: string;
  value: string;
  error?: string;
  onChange: (v: string) => void;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value" | "name">) {
  return (
    <label className="tfc-field" data-field={name}>
      <span className="tfc-reg-label">
        {label}
        {hint && <small> {hint}</small>}
      </span>
      <input
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? `${name}-error` : undefined}
        {...input}
      />
      {error && (
        <p className="tfc-error" id={`${name}-error`}>
          {error}
        </p>
      )}
    </label>
  );
}

/** The TFC 2026 registration form, inside its topic box. */
export default function Register() {
  const [f, setF] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [tried, setTried] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "failed">("idle");
  const [done, setDone] = useState<string | null>(null);
  // Whether the sheet behind the form is connected; until it is, say so
  // rather than take answers that can't be saved.
  const [ready, setReady] = useState<boolean | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const trap = useRef<HTMLInputElement>(null);

  // Someone who registered on this phone sees that, not an empty form.
  useEffect(() => {
    fetch("/api/tfc-register", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setReady(Boolean(d?.ready)))
      .catch(() => setReady(true));
    try {
      const name = localStorage.getItem(DONE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- only known on the client
      if (name) setDone(name);
    } catch {}
  }, []);

  const set = <K extends keyof Fields>(key: K, v: Fields[K]) => {
    const next = { ...f, [key]: v };
    setF(next);
    // Once they've tried to send, problems clear as they're fixed.
    if (tried) setErrors(check(next));
  };
  const toggleHeard = (o: string) => set("heardVia", f.heardVia.includes(o) ? f.heardVia.filter((x) => x !== o) : [...f.heardVia, o]);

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
      el?.querySelector<HTMLInputElement>("input")?.focus({ preventScroll: true });
      return;
    }
    setState("sending");
    try {
      const res = await fetch("/api/tfc-register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...f,
          heardOther: f.heardVia.includes("Other") ? f.heardOther : "",
          website: trap.current?.value ?? "",
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) throw new Error(data?.error || "Failed");
      const firstName = f.fullName.trim().split(/\s+/)[0];
      try {
        localStorage.setItem(DONE_KEY, firstName);
      } catch {}
      const box = form.current?.closest<HTMLElement>(".tfc-topic");
      setDone(firstName);
      setF(EMPTY);
      // The thank-you is short; bring the top of the box back into view.
      if (box) requestAnimationFrame(() => scrollToElement(box));
      setTried(false);
      setState("idle");
    } catch {
      setState("failed");
    }
  };

  if (done)
    return (
      <div className="tfc-registered" role="status">
        <span className="tfc-registered-tick" aria-hidden>
          <Check size={30} strokeWidth={3} />
        </span>
        <h3>You&rsquo;re registered, {done}.</h3>
        <p>
          See you {EVENT.dates} at the {EVENT.venue}, {EVENT.place}.
        </p>
        <div className="tfc-registered-links">
          <a href={LINKS.calendar} target="_blank" rel="noreferrer">
            Add to calendar ↗
          </a>
          <a href={LINKS.whatsapp} target="_blank" rel="noreferrer">
            WhatsApp updates ↗
          </a>
          <button
            type="button"
            onClick={() => {
              try {
                localStorage.removeItem(DONE_KEY);
              } catch {}
              setDone(null);
            }}
          >
            Register someone else
          </button>
        </div>
      </div>
    );

  if (ready === null) return <p className="tfc-note tfc-form-wait">One moment…</p>;
  if (!ready)
    return (
      <div className="tfc-registered">
        <h3>Registration opens very soon.</h3>
        <p>Check back shortly, or join the WhatsApp updates to hear the moment it opens.</p>
        <div className="tfc-registered-links">
          <a href={LINKS.whatsapp} target="_blank" rel="noreferrer">
            WhatsApp updates ↗
          </a>
        </div>
      </div>
    );

  return (
    <form ref={form} className="tfc-form" onSubmit={submit} noValidate>
      <div className="tfc-form-grid">
        <Text name="fullName" label="Full name" value={f.fullName} error={errors.fullName} onChange={(v) => set("fullName", v)} autoComplete="name" placeholder="First and last name" />
        <Text
          name="phone"
          label="Phone number"
          hint="WhatsApp if you have it"
          value={f.phone}
          error={errors.phone}
          onChange={(v) => set("phone", v)}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="080…"
        />
        <Text
          name="email"
          label="Email"
          hint="Optional"
          value={f.email}
          error={errors.email}
          onChange={(v) => set("email", v)}
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@example.com"
        />
        <Text
          name="location"
          label="Where are you coming from?"
          value={f.location}
          error={errors.location}
          onChange={(v) => set("location", v)}
          autoComplete="off"
          placeholder="e.g. Udu, Ekpan, Jakpa"
        />
        <Choices name="gender" label="Gender" options={["Male", "Female"]} value={f.gender} error={errors.gender} onChange={(v) => set("gender", v)} />
        <Choices name="ageRange" label="Age" options={AGE_RANGES} value={f.ageRange} error={errors.ageRange} onChange={(v) => set("ageRange", v)} />
        <Choices name="attending" label="How will you join?" options={["In person", "Online"]} value={f.attending} error={errors.attending} onChange={(v) => set("attending", v)} />
        <Choices
          name="firstTime"
          label="Is this your first TFC?"
          options={["Yes, my first", "No, I’ve been before"]}
          value={f.firstTime}
          error={errors.firstTime}
          onChange={(v) => set("firstTime", v)}
        />
        <Choices name="heardVia" label="How did you hear about TFC?" options={HEARD_VIA} value={f.heardVia} multiple error={errors.heardVia} onChange={toggleHeard} />
        {f.heardVia.includes("Other") && (
          <Text name="heardOther" label="Where else?" value={f.heardOther} error={errors.heardOther} onChange={(v) => set("heardOther", v)} placeholder="Tell us" />
        )}
      </div>
      {/* Hidden from people; bots fill it in. */}
      <input ref={trap} type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="tfc-trap" />
      <div className="tfc-form-end">
        <button type="submit" className="tfc-submit" disabled={state === "sending"}>
          {state === "sending" ? (
            <>
              <LoaderCircle size={18} className="tfc-spin" aria-hidden /> Registering…
            </>
          ) : (
            <>
              Register <ArrowRight size={18} aria-hidden />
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
