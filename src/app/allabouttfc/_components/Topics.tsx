"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, Copy, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { DesignCard } from "./Design";
import { LINKS, PARTNER_ACCOUNT, SCHEDULE, SECTIONS, type Design, type Section } from "./data";
import { scrollToElement } from "./scroll";

const EASE = [0.22, 1, 0.36, 1] as const;

const CONNECT_LINKS = [
  { title: "Get directions", href: LINKS.map },
  { title: "Watch online", href: LINKS.youtube },
  { title: "WhatsApp updates", href: LINKS.whatsapp },
  { title: "Telegram updates", href: LINKS.telegram },
  { title: "Add to calendar", href: LINKS.calendar },
];

/** The designs of one topic in a row you can swipe, drag or step through. */
function Slider({ designs, title }: { designs: Design[]; title: string }) {
  const quiet = useReducedMotion();
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const [progress, setProgress] = useState(0);
  const [edges, setEdges] = useState({ start: true, end: designs.length < 2 });

  const measure = () => {
    const t = track.current;
    if (!t) return;
    const max = t.scrollWidth - t.clientWidth;
    setProgress(max > 0 ? t.scrollLeft / max : 1);
    setEdges({ start: t.scrollLeft < 4, end: t.scrollLeft > max - 4 });
  };
  useEffect(() => {
    // Measure once the row has laid out.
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
    t.scrollTo({ left, behavior: quiet ? "auto" : "smooth" });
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
    // Settle on the nearest design once the snap is back on.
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
          <motion.div
            key={design.id}
            className="tfc-slide"
            initial={quiet ? false : { opacity: 0, x: 48 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.06 + i * 0.045, duration: 0.5, ease: EASE }}
          >
            <DesignCard design={design} rounded="rounded-[18px]" />
          </motion.div>
        ))}
      </div>
      {designs.length > 1 && (
        <div className="tfc-slider-bar">
          <span className="tfc-slider-progress" aria-hidden>
            <span style={{ transform: `scaleX(${Math.max(0.08, progress)})` }} />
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
            transition={{ duration: 0.25 }}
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

function Topic({
  section,
  index,
  open,
  onToggle,
  setRef,
}: {
  section: Section;
  index: number;
  open: boolean;
  onToggle: () => void;
  setRef: (el: HTMLLIElement | null) => void;
}) {
  const quiet = useReducedMotion();
  const designs = section.designs.filter((d) => d.src);
  const panel = `${section.id}-panel`;
  const warmed = useRef(false);
  const warm = () => {
    if (warmed.current) return;
    warmed.current = true;
    for (const d of designs) if (d.thumb) new Image().src = d.thumb;
  };
  return (
    <motion.li
      ref={setRef}
      id={section.id}
      className={`tfc-topic${open ? " is-open" : ""}`}
      style={{ background: section.bg, color: section.fg, "--topic-accent": section.accent, "--topic-glow": section.glow, "--topic-delay": `${index * -2.3}s` } as React.CSSProperties}
      initial={quiet ? false : { opacity: 0, y: 70 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -60px 0px" }}
      transition={{ duration: 0.85, ease: EASE, delay: (index % 3) * 0.06 }}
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
          onClick={onToggle}
          // Fetch the designs while the finger or pointer is still on its way.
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
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="panel"
            id={panel}
            role="region"
            aria-label={section.title}
            className="tfc-topic-panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ height: { duration: quiet ? 0 : 0.45, ease: EASE }, opacity: { duration: quiet ? 0 : 0.25 } }}
          >
            <div className="tfc-topic-body">
              {designs.length > 0 && <Slider designs={designs} title={section.title} />}
              <Details section={section} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  );
}

/** Every topic as a coloured box; open one to see its designs. */
export default function Topics() {
  const [open, setOpen] = useState<string | null>(null);
  const boxes = useRef<Record<string, HTMLLIElement | null>>({});

  const reveal = (id: string, delay: number) =>
    setTimeout(() => {
      const el = boxes.current[id];
      if (el) scrollToElement(el);
    }, delay);

  // A shared link like /allabouttfc#prepare opens that topic.
  useEffect(() => {
    const id = location.hash.slice(1);
    if (!SECTIONS.some((s) => s.id === id)) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the hash is only known on the client
    setOpen(id);
    const t = reveal(id, 300);
    return () => clearTimeout(t);
  }, []);

  const toggle = (id: string) => {
    const next = open === id ? null : id;
    setOpen(next);
    history.replaceState(history.state, "", next ? `#${next}` : location.pathname);
    // Let the box above close first, then glide to the one just opened.
    if (next) reveal(next, open ? 300 : 60);
  };

  return (
    <section className="tfc-topics" aria-label="TFC topics">
      <ul>
        {SECTIONS.map((section, index) => (
          <Topic
            key={section.id}
            section={section}
            index={index}
            open={open === section.id}
            onToggle={() => toggle(section.id)}
            setRef={(el) => {
              boxes.current[section.id] = el;
            }}
          />
        ))}
      </ul>
    </section>
  );
}
