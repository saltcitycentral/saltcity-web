"use client";

import { ArrowLeft, ArrowRight, Check, Copy, Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { memo, useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { DesignCard } from "./Design";
import Register from "./Register";
import { LINKS, PARTNER_ACCOUNT, SCHEDULE, SECTIONS, type Design, type Section } from "./data";
import { scrollToElement } from "./scroll";

const EASE = "cubic-bezier(.22,1,.36,1)";
const OPEN_MS = 560;
const CLOSE_MS = 420;

const CONNECT_LINKS = [
  { title: "Get directions", href: LINKS.map },
  { title: "Watch online", href: LINKS.youtube },
  { title: "WhatsApp updates", href: LINKS.whatsapp },
  { title: "Telegram updates", href: LINKS.telegram },
  { title: "Add to calendar", href: LINKS.calendar },
];

/** Every box, and the closing section after them. */
const moving = () => {
  const els = Array.from(document.querySelectorAll<HTMLElement>(".tfc-topic"));
  const end = document.getElementById("declaration");
  return end ? [...els, end] : els;
};
/** What sits below a box, and so moves when it opens or closes. */
const below = (id: string) => {
  const els = moving();
  return els.slice(els.findIndex((el) => el.id === id) + 1);
};

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The designs of one topic in a row you can swipe, drag or step through. */
function Slider({ designs, title }: { designs: Design[]; title: string }) {
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const [edges, setEdges] = useState({ start: true, end: designs.length < 2 });

  // Runs on every scroll frame, so it writes straight to the page and only
  // touches React when an arrow needs to switch on or off.
  const measure = () => {
    const t = track.current;
    if (!t) return;
    const max = t.scrollWidth - t.clientWidth;
    if (bar.current) bar.current.style.transform = `scaleX(${Math.max(0.08, max > 0 ? t.scrollLeft / max : 1)})`;
    const start = t.scrollLeft < 4;
    const end = t.scrollLeft > max - 4;
    setEdges((e) => (e.start === start && e.end === end ? e : { start, end }));
  };
  useEffect(() => {
    const frame = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(frame);
  }, []);

  /** Move by whole designs; 0 settles on the nearest one. */
  const step = (direction: number) => {
    const t = track.current;
    const card = t?.firstElementChild as HTMLElement | null;
    if (!t || !card) return;
    const size = card.offsetWidth + (parseFloat(getComputedStyle(t).columnGap) || 0);
    const left = (Math.round(t.scrollLeft / size) + direction) * size;
    t.scrollTo({ left, behavior: reducedMotion() ? "auto" : "smooth" });
  };

  // Mouse users can grab the row and pull it, like on a phone.
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !track.current) return;
    drag.current = { x: e.clientX, left: track.current.scrollLeft, moved: false };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const t = track.current;
    if (!drag.current || !t) return;
    const dx = e.clientX - drag.current.x;
    if (!drag.current.moved && Math.abs(dx) > 6) {
      drag.current.moved = true;
      t.classList.add("is-dragging");
    }
    if (drag.current.moved) t.scrollLeft = drag.current.left - dx;
  };
  const endDrag = () => {
    const t = track.current;
    if (!drag.current || !t) return;
    const moved = drag.current.moved;
    t.classList.remove("is-dragging");
    if (moved) requestAnimationFrame(() => step(0));
    setTimeout(() => (drag.current = null), 0);
  };

  return (
    <div className="tfc-slider">
      <div
        ref={track}
        className="tfc-track"
        onScroll={measure}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        onClickCapture={(e) => {
          if (drag.current?.moved) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
        aria-label={`${title} designs`}
      >
        {designs.map((design, i) => (
          <div key={design.id} className="tfc-slide" style={{ "--i": Math.min(i, 4) } as React.CSSProperties}>
            <DesignCard design={design} rounded="rounded-[18px]" eager={i < 3} />
          </div>
        ))}
      </div>
      {designs.length > 1 && (
        <div className="tfc-slider-bar">
          <span className="tfc-slider-progress" aria-hidden>
            <span ref={bar} style={{ transform: "scaleX(.08)" }} />
          </span>
          <button type="button" onClick={() => step(-1)} disabled={edges.start} aria-label="Previous design">
            <ArrowLeft size={18} />
          </button>
          <button type="button" onClick={() => step(1)} disabled={edges.end} aria-label="Next design">
            <ArrowRight size={18} />
          </button>
        </div>
      )}
    </div>
  );
}

function Details({ section }: { section: Section }) {
  const [day, setDay] = useState(0);
  const [copied, setCopied] = useState(false);
  if (section.id === "register") return <Register />;
  if (section.id === "connect")
    return (
      <div className="tfc-links">
        {CONNECT_LINKS.map((link) => (
          <a key={link.title} href={link.href} target="_blank" rel="noreferrer">
            {link.title} <span aria-hidden>↗</span>
          </a>
        ))}
      </div>
    );
  if (section.id === "schedule")
    return (
      <div className="tfc-schedule">
        <div className="tfc-days" role="group" aria-label="Choose a day">
          {SCHEDULE.map((item, i) => (
            <button key={item.date} type="button" onClick={() => setDay(i)} aria-pressed={day === i}>
              <strong>{item.day}</strong>
              <span>{item.date}</span>
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={day}
            className="tfc-sessions"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
          >
            {SCHEDULE[day].items.map((item) => (
              <p key={item.what}>
                <span>{item.time}</span>
                <strong>{item.what}</strong>
              </p>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    );
  if (section.id === "partner")
    return (
      <div className="tfc-account">
        <span>{PARTNER_ACCOUNT.bank}</span>
        <strong>{PARTNER_ACCOUNT.number}</strong>
        <div>
          <span>{PARTNER_ACCOUNT.name}</span>
          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(PARTNER_ACCOUNT.number);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              } catch {}
            }}
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {copied ? "Copied" : "Copy number"}
          </button>
        </div>
      </div>
    );
  if (section.id === "kpi") return <p className="tfc-note">The TFC 2026 targets will be posted here.</p>;
  if (section.id === "playlist") return <p className="tfc-note">The playlist is coming soon.</p>;
  return null;
}

/** One coloured box. Re-renders only when it opens or closes. */
const Topic = memo(function Topic({
  section,
  index,
  open,
  onToggle,
}: {
  section: Section;
  index: number;
  open: boolean;
  onToggle: (id: string) => void;
}) {
  const designs = section.designs.filter((d) => d.src);
  const panel = `${section.id}-panel`;
  const warmed = useRef(false);
  // Fetch the first designs while the finger or pointer is still on its way.
  const warm = () => {
    if (warmed.current) return;
    warmed.current = true;
    for (const d of designs.slice(0, 3)) if (d.thumb) new Image().src = d.thumb;
  };
  return (
    <li
      id={section.id}
      className={`tfc-topic${open ? " is-open" : ""}`}
      style={
        {
          background: section.bg,
          color: section.fg,
          "--topic-fg": section.fg,
          "--topic-bg": section.bg,
          "--topic-accent": section.accent,
          "--topic-glow": section.glow,
          "--topic-delay": `${index * -2.3}s`,
          "--n": index % 3,
        } as React.CSSProperties
      }
    >
      {/* A second colour drifting through the box, and the TFC ripple rings. */}
      <span className="tfc-topic-glow" aria-hidden />
      <span className="tfc-topic-rings" aria-hidden />
      <h2>
        <button
          type="button"
          className="tfc-topic-head"
          aria-expanded={open}
          aria-controls={panel}
          onClick={() => onToggle(section.id)}
          onPointerEnter={warm}
          onPointerDown={warm}
          data-cursor={open ? "Close" : "Open"}
        >
          <span className="tfc-topic-no">{section.no}</span>
          <span className="tfc-topic-text">
            <span className="tfc-topic-title">{section.title}</span>
            <span className="tfc-topic-kicker">{section.kicker}</span>
          </span>
          <span className="tfc-topic-plus" aria-hidden>
            <Plus size={22} strokeWidth={2.4} />
          </span>
        </button>
      </h2>
      {open && (
        <div id={panel} role="region" aria-label={section.title} className="tfc-topic-panel">
          <div className="tfc-topic-body">
            {designs.length > 0 && <Slider designs={designs} title={section.title} />}
            <Details section={section} />
          </div>
        </div>
      )}
    </li>
  );
});

/**
 * Every topic as a coloured box; open one to see its designs.
 *
 * Opening doesn't animate height, which would re-lay the whole page on every
 * frame. The box opens at once, and everything below it is put back where it
 * was and slid down into place with a transform, which the phone's graphics
 * chip does on its own. Closing is the same in reverse.
 */
export default function Topics() {
  const [open, setOpen] = useState<string | null>(null);
  const list = useRef<HTMLUListElement>(null);
  const pending = useRef<(() => void) | null>(null);

  const settle = (els: HTMLElement[], ms: number, done: () => void) => {
    const finish = () => {
      clearTimeout(timer);
      pending.current = null;
      done();
      for (const el of els) {
        el.style.transition = "";
        el.style.transform = "";
        el.style.willChange = "";
      }
    };
    const timer = setTimeout(finish, ms + 40);
    pending.current = finish;
  };

  const toggle = useCallback((id: string) => {
    // A second tap mid-way finishes the first move at once.
    pending.current?.();
    const box = document.getElementById(id);
    if (!box) return;
    const quiet = reducedMotion();
    const current = list.current?.querySelector<HTMLElement>(".tfc-topic.is-open")?.id ?? null;

    if (current === id) {
      history.replaceState(history.state, "", location.pathname);
      const height = box.querySelector<HTMLElement>(".tfc-topic-panel")?.offsetHeight ?? 0;
      if (quiet || !height) {
        setOpen(null);
        return;
      }
      // Slide everything below up over the panel, then take the panel away.
      box.setAttribute("data-closing", "");
      const els = below(id);
      for (const el of els) {
        el.style.willChange = "transform";
        el.style.transition = `transform ${CLOSE_MS}ms ${EASE}`;
        el.style.transform = `translateY(${-height}px)`;
      }
      settle(els, CLOSE_MS, () => {
        flushSync(() => setOpen(null));
        box.removeAttribute("data-closing");
      });
      return;
    }

    const before = new Map(moving().map((el) => [el, el.getBoundingClientRect().top]));
    flushSync(() => setOpen(id));
    history.replaceState(history.state, "", `#${id}`);

    // If a box above was open it has just closed: keep this one under the
    // finger rather than letting it jump up the screen.
    const shift = box.getBoundingClientRect().top - (before.get(box) ?? 0);
    if (Math.abs(shift) > 1) window.scrollBy({ top: shift, behavior: "instant" });

    if (!quiet) {
      const els = below(id);
      for (const el of els) {
        el.style.transition = "none";
        el.style.willChange = "transform";
        el.style.transform = `translateY(${(before.get(el) ?? 0) - el.getBoundingClientRect().top}px)`;
      }
      void box.offsetHeight; // lock in the starting place before sliding
      for (const el of els) {
        el.style.transition = `transform ${OPEN_MS}ms ${EASE}`;
        el.style.transform = "translateY(0)";
      }
      settle(els, OPEN_MS, () => {});
    }

    // Opened low on the screen: bring the designs up into view.
    if (box.getBoundingClientRect().top > innerHeight * 0.42) scrollToElement(box);
  }, []);

  // A shared link like allabouttfc.com/#prepare opens that topic.
  useEffect(() => {
    const id = location.hash.slice(1);
    if (!SECTIONS.some((s) => s.id === id)) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the hash is only known on the client
    setOpen(id);
    // Skip its rise-in, so the scroll lands where the box really is.
    document.getElementById(id)?.setAttribute("data-seen", "");
    const t = setTimeout(() => {
      const el = document.getElementById(id);
      if (el) scrollToElement(el);
    }, 300);
    return () => clearTimeout(t);
  }, []);

  return (
    <section className="tfc-topics" aria-label="TFC topics">
      <ul ref={list}>
        {SECTIONS.map((section, index) => (
          <Topic key={section.id} section={section} index={index} open={open === section.id} onToggle={toggle} />
        ))}
      </ul>
    </section>
  );
}
