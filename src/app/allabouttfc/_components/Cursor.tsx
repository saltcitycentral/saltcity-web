"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A soft cursor that grows into a label over anything marked data-cursor
 * ("Open", "View"). Only on devices with a fine pointer. It is moved with a
 * plain transform each frame; no blend mode, which would make the browser
 * re-mix the whole page under it.
 */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string | null>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- only known on the client
    setOn(true);
    let x = -100, y = -100, cx = -100, cy = -100, frame = 0;
    const tick = () => {
      cx += (x - cx) * 0.35;
      cy += (y - cy) * 0.35;
      if (dot.current) dot.current.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      frame = Math.abs(x - cx) + Math.abs(y - cy) > 0.3 ? requestAnimationFrame(tick) : 0;
    };
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!frame) frame = requestAnimationFrame(tick);
      const t = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-cursor]");
      setLabel(t?.dataset.cursor ?? null);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(frame);
    };
  }, []);

  if (!on) return null;
  return (
    <div ref={dot} aria-hidden className="tfc-cursor">
      <div className={label ? "is-big" : undefined}>{label && <span>{label}</span>}</div>
    </div>
  );
}
