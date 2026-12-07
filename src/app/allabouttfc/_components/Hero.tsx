"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { INTRO_DONE, KEY } from "./Intro";

const LINE = "Everything you need to know about".split(" ");
const EASE = [0.22, 1, 0.36, 1] as const;

export default function Hero() {
  const quiet = useReducedMotion();
  // The words rise once the intro has cleared, not behind it.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let willPlay = false;
    try {
      willPlay = !matchMedia("(prefers-reduced-motion: reduce)").matches && sessionStorage.getItem(KEY) !== "1";
    } catch {}
    const go = () => setReady(true);
    if (!willPlay) go();
    window.addEventListener(INTRO_DONE, go);
    return () => window.removeEventListener(INTRO_DONE, go);
  }, []);

  return (
    <section id="top" className="tfc-hero">
      <div className="tfc-hero-ripple" aria-hidden>
        <img src="/images/allabouttfc/ripple.webp" alt="" decoding="async" />
      </div>
      {/* Sinks back and fades as the page moves on: a CSS scroll animation
          the browser runs by itself (see .tfc-hero-inner). */}
      <div className="tfc-hero-inner">
        <h1>
          <span className="tfc-hero-line">
            {LINE.map((word, i) => (
              <span key={i} className="tfc-hero-word">
                <motion.span
                  initial={quiet ? false : { y: "110%" }}
                  animate={ready ? { y: "0%" } : undefined}
                  transition={{ delay: 0.15 + i * 0.06, duration: 0.9, ease: EASE }}
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </span>
          {/* The logo finishes the sentence. */}
          <motion.img
            src="/images/allabouttfc/logo.webp"
            alt="The Faith Convention"
            className="tfc-hero-logo"
            initial={quiet ? false : { opacity: 0, y: 30, scale: 0.9 }}
            animate={ready ? { opacity: 1, y: 0, scale: 1 } : undefined}
            transition={{ delay: 0.15 + LINE.length * 0.06 + 0.1, duration: 1, ease: EASE }}
          />
        </h1>
      </div>
    </section>
  );
}
