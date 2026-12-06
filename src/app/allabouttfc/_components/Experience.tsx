"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { SECTIONS } from "./data";
import Archive from "./Archive";
import Cursor from "./Cursor";
import Nav from "./Nav";
import Declaration from "./Declaration";
import Hero from "./Hero";
import { SLIDES, type SlideId } from "./slide";

const last = SLIDES.length - 1;

export default function Experience() {
  const [step, setStep] = useState(0);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const wheelAt = useRef(0);
  const go = useCallback((index: number) => setStep(Math.max(0, Math.min(last, index))), []);

  useEffect(() => {
    const navigate = (event: Event) => {
      const id = (event as CustomEvent<SlideId>).detail;
      const index = SLIDES.indexOf(id);
      if (index !== -1) go(index);
    };
    const hash = location.hash.slice(1) as SlideId;
    const initial = SLIDES.indexOf(hash);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restore a direct topic link after hydration
    if (initial !== -1) go(initial);
    window.addEventListener("tfc:navigate", navigate);
    return () => window.removeEventListener("tfc:navigate", navigate);
  }, [go]);

  useEffect(() => {
    const id = SLIDES[step];
    history.replaceState(null, "", step === 0 ? location.pathname : `#${id}`);
    const bg = step === last ? "#c81d0d" : "#12060a";
    document.documentElement.style.setProperty("--bg", bg);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", bg);
    // Leave the rest of the church site's colours alone after navigating away.
    return () => { document.documentElement.style.removeProperty("--bg"); };
  }, [step]);

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (document.querySelector('[role="dialog"]')) return;
      if ((event.target as HTMLElement)?.closest("input, textarea, select, [contenteditable=true]")) return;
      if (event.key === "ArrowRight" || event.key === "PageDown") {
        event.preventDefault();
        setStep((s) => Math.min(last, s + 1));
      } else if (event.key === "ArrowLeft" || event.key === "PageUp") {
        event.preventDefault();
        setStep((s) => Math.max(0, s - 1));
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  const onWheel = (event: React.WheelEvent) => {
    if ((event.target as HTMLElement).closest("[data-no-slide]")) return;
    if (Math.abs(event.deltaX) < 45 || Math.abs(event.deltaX) < Math.abs(event.deltaY) * 1.25) return;
    if (Date.now() - wheelAt.current < 650) return;
    wheelAt.current = Date.now();
    setStep((s) => Math.max(0, Math.min(last, s + (event.deltaX > 0 ? 1 : -1))));
  };

  const onTouchStart = (event: React.TouchEvent) => {
    if ((event.target as HTMLElement).closest("[data-no-slide]")) return;
    touch.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
  };
  const onTouchEnd = (event: React.TouchEvent) => {
    if (!touch.current) return;
    const dx = event.changedTouches[0].clientX - touch.current.x;
    const dy = event.changedTouches[0].clientY - touch.current.y;
    touch.current = null;
    if (Math.abs(dx) < 65 || Math.abs(dx) < Math.abs(dy) * 1.25) return;
    setStep((s) => Math.max(0, Math.min(last, s + (dx < 0 ? 1 : -1))));
  };

  const screen = step === 0 ? 0 : step === last ? 2 : 1;
  const topic = SECTIONS[Math.max(0, Math.min(SECTIONS.length - 1, step - 1))];
  const label = step === 0 ? "Welcome" : step === last ? "The declaration" : topic.title;

  return (
    <div className="slide-shell grain" onWheel={onWheel} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <Nav step={step} onNavigate={go} />
      <Cursor />
      <main className="slide-track" style={{ transform: `translate3d(-${screen * 100}vw,0,0)` }}>
        <Hero active={screen === 0} />
        <Archive active={screen === 1} activeIndex={step - 1} onSelect={(index) => go(index + 1)} />
        <Declaration active={step === last} />
      </main>
      <div className="slide-controls" aria-label="Slide navigation">
        <button type="button" onClick={() => go(step - 1)} disabled={step === 0} aria-label="Previous slide"><ArrowLeft size={20} strokeWidth={2} /></button>
        <span className="slide-progress"><strong>{String(step + 1).padStart(2, "0")}</strong><span>/</span>{String(SLIDES.length).padStart(2, "0")} <em>{label}</em></span>
        <button type="button" onClick={() => go(step + 1)} disabled={step === last} aria-label="Next slide"><ArrowRight size={20} strokeWidth={2} /></button>
      </div>
    </div>
  );
}
