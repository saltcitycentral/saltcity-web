"use client";

import { motion, useReducedMotion } from "motion/react";
import { EVENT, LINKS } from "./data";
import { scrollToElement } from "./scroll";

const EASE = [0.22, 1, 0.36, 1] as const;

export default function Declaration() {
  const quiet = useReducedMotion();
  const from = (x: string) => (quiet ? false : { x, opacity: 0 });
  return (
    <section id="declaration" className="tfc-declaration">
      <div className="tfc-declaration-inner">
        <span className="tfc-eyebrow">The Faith Convention 2026</span>
        <h2 aria-label="Prepare to multiply">
          <motion.span initial={from("-40%")} whileInView={{ x: 0, opacity: 1 }} viewport={{ once: true, amount: 0.6 }} transition={{ duration: 0.9, ease: EASE }}>
            Prepare
          </motion.span>
          <motion.span initial={from("40%")} whileInView={{ x: 0, opacity: 1 }} viewport={{ once: true, amount: 0.6 }} transition={{ delay: 0.1, duration: 0.9, ease: EASE }}>
            to multiply.
          </motion.span>
        </h2>
        <div className="tfc-declaration-footer">
          <p>
            {EVENT.dates}
            <br />
            <strong>
              {EVENT.venue}, {EVENT.place}
            </strong>
          </p>
          <div>
            <a href={LINKS.calendar} target="_blank" rel="noreferrer">
              Save the dates ↗
            </a>
            <button type="button" onClick={() => scrollToElement("top")}>
              Back to the top
            </button>
          </div>
        </div>
      </div>
      <footer className="tfc-credit">
        <span>© {EVENT.year} SaltCity Central</span>
        <a href={LINKS.church}>saltcitycentral.org</a>
      </footer>
    </section>
  );
}
