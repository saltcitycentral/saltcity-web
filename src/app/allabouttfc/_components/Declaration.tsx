"use client";

import { motion, useReducedMotion } from "motion/react";
import { EVENT, LINKS } from "./data";
import { goTo } from "./slide";

export default function Declaration({ active }: { active: boolean }) {
  const quiet = useReducedMotion();
  return <section id="declaration" className="deck-screen declaration-screen" inert={!active}>
    <div className="declaration-inner">
      <motion.span className="eyebrow" animate={{ opacity: active ? 1 : 0, y: active ? 0 : 20 }} transition={{ duration: quiet ? 0 : 0.4 }}>The Faith Convention 2026</motion.span>
      <h2 aria-label="Prepare to multiply"><motion.span animate={{ x: active ? 0 : quiet ? 0 : "-70%", opacity: active ? 1 : 0 }} transition={{ duration: quiet ? 0 : 0.75, ease: [0.22, 1, 0.36, 1] }}>Prepare</motion.span><motion.span animate={{ x: active ? 0 : quiet ? 0 : "70%", opacity: active ? 1 : 0 }} transition={{ delay: quiet ? 0 : 0.1, duration: quiet ? 0 : 0.75, ease: [0.22, 1, 0.36, 1] }}>to multiply.</motion.span></h2>
      <motion.div className="declaration-footer" animate={{ opacity: active ? 1 : 0, y: active ? 0 : 24 }} transition={{ delay: quiet ? 0 : 0.3, duration: quiet ? 0 : 0.5 }}><p>{EVENT.dates}<br /><strong>{EVENT.venue}, {EVENT.place}</strong></p><div><a href={LINKS.calendar} target="_blank" rel="noreferrer">Save the dates ↗</a><button type="button" onClick={() => goTo("top")}>Back to the start</button></div></motion.div>
    </div>
    <footer className="declaration-credit"><span>© {EVENT.year} SaltCity Central</span><a href={LINKS.church}>saltcitycentral.org</a></footer>
  </section>;
}
