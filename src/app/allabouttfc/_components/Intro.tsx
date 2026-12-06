"use client";

import { useEffect, useState } from "react";

export const KEY = "tfc26-site-intro-v2";
export const INTRO_DONE = "tfc:intro-done";
const LENGTH = 2400;
export const REPLAY = "tfc:replay";

export default function Intro() {
  const [playing, setPlaying] = useState(false);
  const [run, setRun] = useState(0);

  useEffect(() => {
    let quiet = false;
    let seen = false;
    try {
      quiet = matchMedia("(prefers-reduced-motion: reduce)").matches;
      seen = sessionStorage.getItem(KEY) === "1";
    } catch {}
    // eslint-disable-next-line react-hooks/set-state-in-effect -- decide once after hydration
    setPlaying(!quiet && !seen);
    document.getElementById("cover")?.style.setProperty("display", "none");
    const replay = () => { setRun((n) => n + 1); setPlaying(true); };
    window.addEventListener(REPLAY, replay);
    return () => window.removeEventListener(REPLAY, replay);
  }, []);

  useEffect(() => {
    if (!playing) return;
    try { sessionStorage.setItem(KEY, "1"); } catch {}
    document.documentElement.dataset.intro = "on";
    const end = setTimeout(() => setPlaying(false), LENGTH);
    const escape = (event: KeyboardEvent) => event.key === "Escape" && setPlaying(false);
    window.addEventListener("keydown", escape);
    return () => { clearTimeout(end); window.removeEventListener("keydown", escape); delete document.documentElement.dataset.intro; window.dispatchEvent(new Event(INTRO_DONE)); };
  }, [playing, run]);

  if (!playing) return null;
  return <div key={run} className="intro" role="dialog" aria-modal="true" aria-label="The Faith Convention introduction">
    <img className="intro-logo" src="/images/allabouttfc/logo-date.png" alt="The Faith Convention, 8–13 December 2026" />
    <button type="button" onClick={() => setPlaying(false)} className="intro-skip">Skip</button>
  </div>;
}
