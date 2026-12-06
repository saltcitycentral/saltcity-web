"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import Cursor from "./Cursor";
import Declaration from "./Declaration";
import Hero from "./Hero";
import Topics from "./Topics";

/** Smooth scrolling that pauses while the intro or a full-size design is open. */
function useSmoothScroll() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4) });
    window.__tfcLenis = lenis;
    let frame = requestAnimationFrame(function raf(time) {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    });
    const root = document.querySelector(".tfc-root");
    const sync = () => (root?.querySelector("[role=dialog]") ? lenis.stop() : lenis.start());
    const watch = new MutationObserver(sync);
    if (root) watch.observe(root, { childList: true, subtree: true });
    sync();
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      lenis.destroy();
      delete window.__tfcLenis;
    };
  }, []);
}

export default function Experience() {
  useSmoothScroll();
  return (
    <div className="tfc-page grain">
      <Cursor />
      <main>
        <Hero />
        <Topics />
        <Declaration />
      </main>
    </div>
  );
}
