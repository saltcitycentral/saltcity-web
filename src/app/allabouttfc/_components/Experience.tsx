"use client";

import { useEffect } from "react";
import Cursor from "./Cursor";
import Declaration from "./Declaration";
import Hero from "./Hero";
import Topics from "./Topics";

/**
 * The looping background motion (hero ripple, topic glows) only runs while
 * its box is on screen, so the phone isn't animating what nobody can see.
 */
// Marked with data- attributes, not classes: React rewrites a box's class
// when it opens, which would wipe these out.
function usePauseOffscreen() {
  useEffect(() => {
    const boxes = document.querySelectorAll<HTMLElement>(".tfc-hero, .tfc-topic");
    const watch = new IntersectionObserver((entries) => {
      for (const entry of entries) entry.target.toggleAttribute("data-live", entry.isIntersecting);
    });
    // Each box rises in once, the first time it comes on screen.
    const seen = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-seen", "");
          seen.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -60px 0px" },
    );
    boxes.forEach((box) => {
      watch.observe(box);
      if (box.matches(".tfc-topic")) seen.observe(box);
    });
    return () => {
      watch.disconnect();
      seen.disconnect();
    };
  }, []);
}

export default function Experience() {
  usePauseOffscreen();
  return (
    <div className="tfc-page">
      <Cursor />
      <main>
        <Hero />
        <Topics />
        <Declaration />
      </main>
    </div>
  );
}
