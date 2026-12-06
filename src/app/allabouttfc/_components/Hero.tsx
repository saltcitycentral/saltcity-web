"use client";

import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import { EVENT } from "./data";
import { goTo } from "./slide";

export default function Hero({ active }: { active: boolean }) {
  return <section id="top" className="deck-screen hero-screen" inert={!active}>
    <div className="hero-ripple" aria-hidden><img src="/images/allabouttfc/ripple.webp" alt="" /></div>
    <div className="hero-content">
      <motion.img src="/images/allabouttfc/logo-date.png" alt="The Faith Convention, 8–13 December 2026" className="hero-lockup" initial={{ opacity: 0, y: 30, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} />
      <motion.div className="hero-intro" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.7 }}>
        <span className="eyebrow">{EVENT.theme} · {EVENT.place}</span>
        <h1>All about <em>The Faith Convention.</em></h1>
        <button type="button" className="hero-explore" onClick={() => goTo("about")}>Explore TFC <ArrowRight size={20} /></button>
      </motion.div>
    </div>
    <p className="hero-direction">Swipe, or use the arrow keys.</p>
  </section>;
}
