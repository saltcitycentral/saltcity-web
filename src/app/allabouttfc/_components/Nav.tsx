"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { EVENT, SECTIONS } from "./data";
import { REPLAY } from "./Intro";
import { SLIDES } from "./slide";

const ITEMS = [{ title: "Home", no: "00" }, ...SECTIONS.map((item) => ({ title: item.title, no: item.no })), { title: "The declaration", no: "10" }];

export default function Nav({ step, onNavigate }: { step: number; onNavigate: (index: number) => void }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const jump = (index: number) => { setOpen(false); onNavigate(index); };
  return <>
    <div className="deck-progress-bar" aria-hidden><span style={{ transform: `scaleX(${(step + 1) / SLIDES.length})` }} /></div>
    <header className="deck-header">
      <button type="button" onClick={() => jump(0)} className="deck-brand" aria-label="TFC home">TFC <span>’26</span></button>
      <button type="button" onClick={() => setOpen(true)} className="deck-index" aria-expanded={open}>Index <span aria-hidden>☰</span></button>
    </header>
    <AnimatePresence>
      {open && <motion.div className="deck-menu" role="dialog" aria-modal="true" aria-label="Site index" initial={{ clipPath: "circle(0% at 95% 4%)" }} animate={{ clipPath: "circle(150% at 95% 4%)" }} exit={{ clipPath: "circle(0% at 95% 4%)" }} transition={{ duration: 0.65, ease: [0.7, 0, 0.2, 1] }}>
        <div className="deck-menu-head"><strong>TFC ’26</strong><button type="button" onClick={() => setOpen(false)}>Close ✕</button></div>
        <div className="deck-menu-list">{ITEMS.map((item, index) => <button key={item.no} type="button" onClick={() => jump(index)} aria-current={step === index ? "page" : undefined}><span>{item.no}</span><strong>{item.title}</strong><span aria-hidden>↗</span></button>)}</div>
        <div className="deck-menu-foot"><span>{EVENT.name} {EVENT.year} · {EVENT.dates} · {EVENT.place}</span><button type="button" onClick={() => { setOpen(false); onNavigate(0); window.dispatchEvent(new Event(REPLAY)); }}>Replay the intro</button></div>
      </motion.div>}
    </AnimatePresence>
  </>;
}
