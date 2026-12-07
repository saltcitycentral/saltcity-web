"use client";

import { AnimatePresence, motion } from "motion/react";
import { Download, Expand, Share2, X } from "lucide-react";
import { createContext, useContext, useEffect, useState } from "react";
import type { Design } from "./data";

/**
 * A design: the real file once it's in /public/designs, otherwise a
 * placeholder the same shape, so the page can be judged before the art lands.
 */
export function DesignArt({ design, big = false, eager = false }: { design: Design; big?: boolean; eager?: boolean }) {
  const ratio = design.ratio ?? 4 / 5;
  const [a, b] = design.tone ?? ["#c81d0d", "#f7b92f"];
  if (design.src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={big ? design.src : (design.thumb ?? design.src)}
        alt={design.title}
        className="block h-full w-full object-contain"
        // Full size, the card's copy shows underneath until the big one arrives.
        style={{ aspectRatio: ratio, ...(big && design.thumb ? { background: `url(${design.thumb}) center/contain no-repeat` } : {}) }}
        draggable={false}
        loading={big || eager ? "eager" : "lazy"}
        decoding="async"
      />
    );
  }
  const w = 1080;
  const h = Math.round(w / ratio);
  return (
    <div
      className="relative h-full w-full overflow-hidden select-none"
      style={{ aspectRatio: ratio, background: `linear-gradient(150deg, ${a}, ${b})` }}
      role="img"
      aria-label={`${design.title} (placeholder)`}
    >
      {/* Something of a layout, so it reads as a poster. */}
      <div className="absolute -right-[20%] -top-[12%] aspect-square w-[75%] rounded-full opacity-30" style={{ background: b, filter: "blur(2px)", mixBlendMode: "screen" }} />
      <div className="absolute -bottom-[25%] -left-[15%] aspect-square w-[70%] rounded-full border-[10px] opacity-25" style={{ borderColor: "#fff" }} />
      <div className="absolute inset-[6%] flex flex-col justify-between text-white">
        <div className="flex items-center justify-between text-[9px] font-black uppercase tracking-[0.25em] opacity-80 sm:text-[10px]">
          <span>TFC 2026</span>
          <span>Multiply</span>
        </div>
        <div>
          <p className={`${big ? "text-5xl sm:text-7xl" : "text-2xl sm:text-3xl"} font-black leading-[0.9] tracking-tight drop-shadow-sm`}>
            {design.title}
          </p>
          <p className="mt-3 inline-block rounded-full bg-black/25 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.2em] backdrop-blur-sm sm:text-[10px]">
            Design placeholder · {w}×{h}
          </p>
        </div>
      </div>
    </div>
  );
}

type Ctx = { open: (d: Design) => void };
const LightboxCtx = createContext<Ctx>({ open: () => {} });
export const useLightbox = () => useContext(LightboxCtx);

export function LightboxProvider({ children }: { children: React.ReactNode }) {
  const [current, setCurrent] = useState<Design | null>(null);

  useEffect(() => {
    if (!current) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setCurrent(null);
    window.addEventListener("keydown", onKey);
    // The page behind stays put while a design is open.
    const html = document.documentElement;
    html.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      html.style.overflow = "";
    };
  }, [current]);

  return (
    <LightboxCtx.Provider value={{ open: setCurrent }}>
      {children}
      <AnimatePresence>
        {current && (
          <motion.div
            className="fixed inset-0 z-[120] grid place-items-center bg-black/90 p-4 sm:p-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setCurrent(null)}
            role="dialog"
            aria-modal="true"
            aria-label={current.title}
          >
            <motion.div
              initial={{ scale: 0.94, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="relative max-h-[82vh] max-w-[92vw] overflow-hidden rounded-2xl shadow-2xl"
              style={{ aspectRatio: current.ratio ?? 4 / 5, height: "min(82vh, 115vw)" }}
              onClick={(e) => e.stopPropagation()}
            >
              <DesignArt design={current} big />
            </motion.div>
            <div className="mt-4 flex gap-2" onClick={(e) => e.stopPropagation()}>
              <Actions design={current} light />
              <button
                type="button"
                onClick={() => setCurrent(null)}
                className="grid h-11 w-11 place-items-center rounded-full bg-white text-black transition hover:scale-105"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </LightboxCtx.Provider>
  );
}

/** Download and share, the reason the site exists. */
export function Actions({ design, light = false, download = true }: { design: Design; light?: boolean; download?: boolean }) {
  const [note, setNote] = useState<string | null>(null);
  const base = light
    ? "bg-white text-black hover:bg-[#f7b92f]"
    : "bg-[var(--fg)] text-[var(--bg)] hover:opacity-85";
  const flash = (t: string) => {
    setNote(t);
    setTimeout(() => setNote(null), 1800);
  };
  const share = async () => {
    const url = new URL(design.src ?? `#${design.id}`, location.origin).href;
    try {
      if (navigator.share) await navigator.share({ title: `TFC 2026 · ${design.title}`, url });
      else {
        await navigator.clipboard.writeText(url);
        flash("Link copied");
      }
    } catch {}
  };
  return (
    <div className="relative flex gap-2">
      {download && (design.src ? (
        <a
          href={design.downloadSrc ?? design.src}
          download
          className={`inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-black transition ${base}`}
        >
          <Download size={16} /> Download
        </a>
      ) : (
        <button
          type="button"
          onClick={() => flash("Design coming soon")}
          className={`inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-black transition ${base}`}
        >
          <Download size={16} /> Download
        </button>
      ))}
      <button
        type="button"
        onClick={share}
        className={`inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-black transition ${base}`}
        aria-label={`Share ${design.title}`}
      >
        <Share2 size={16} /> Share
      </button>
      <AnimatePresence>
        {note && (
          <motion.span
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="absolute -top-9 left-0 whitespace-nowrap rounded-full bg-black px-3 py-1 text-xs font-bold text-white"
          >
            {note}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}

/** A design you can open full screen. */
export function DesignCard({ design, className = "", rounded = "rounded-2xl", eager = false }: { design: Design; className?: string; rounded?: string; eager?: boolean }) {
  const { open } = useLightbox();
  return (
    <button
      type="button"
      onClick={() => open(design)}
      // Start fetching the full size as soon as a finger or pointer lands.
      onPointerDown={() => {
        if (design.src) new Image().src = design.src;
      }}
      data-cursor="View"
      className={`group relative block w-full overflow-hidden ${rounded} shadow-[0_30px_80px_-30px_rgba(0,0,0,0.6)] ${className}`}
      aria-label={`View ${design.title}`}
    >
      <DesignArt design={design} eager={eager} />
      <span className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-black/55 text-white opacity-0 transition group-hover:opacity-100">
        <Expand size={15} />
      </span>
    </button>
  );
}
