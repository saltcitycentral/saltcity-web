"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, Copy, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { LINKS, PARTNER_ACCOUNT, SCHEDULE, SECTIONS, type Section } from "./data";
import { DesignCard } from "./Design";

const CONNECT_LINKS = [
  { title: "Get directions", href: LINKS.map },
  { title: "Watch online", href: LINKS.youtube },
  { title: "WhatsApp updates", href: LINKS.whatsapp },
  { title: "Telegram updates", href: LINKS.telegram },
  { title: "Add to calendar", href: LINKS.calendar },
];

function Details({ section }: { section: Section }) {
  const [day, setDay] = useState(0);
  const [copied, setCopied] = useState(false);
  if (section.id === "connect") return <div className="topic-links">{CONNECT_LINKS.map((link) => <a key={link.title} href={link.href} target="_blank" rel="noreferrer">{link.title} <span aria-hidden>↗</span></a>)}</div>;
  if (section.id === "schedule") return <div className="schedule-details">
    <div className="schedule-days" aria-label="Choose a convention day">{SCHEDULE.map((item, i) => <button key={item.date} type="button" onClick={() => setDay(i)} aria-pressed={day === i}><strong>{item.day}</strong><span>{item.date}</span></button>)}</div>
    <div className="schedule-sessions">{SCHEDULE[day].items.map((item) => <p key={item.what}><span>{item.time}</span><strong>{item.what}</strong></p>)}</div>
  </div>;
  if (section.id === "partner") return <div className="partner-details"><span>{PARTNER_ACCOUNT.bank}</span><strong>{PARTNER_ACCOUNT.number}</strong><div><span>{PARTNER_ACCOUNT.name}</span><button type="button" onClick={async () => { try { await navigator.clipboard.writeText(PARTNER_ACCOUNT.number); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {} }}>{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? "Copied" : "Copy number"}</button></div></div>;
  if (section.id === "kpi") return <p className="topic-note">The TFC 2026 targets will be posted here.</p>;
  if (section.id === "playlist") return <p className="topic-note">The playlist is coming soon.</p>;
  return null;
}

export default function Archive({ active, activeIndex, onSelect }: { active: boolean; activeIndex: number; onSelect: (index: number) => void }) {
  const quiet = useReducedMotion();
  const section = SECTIONS[Math.max(0, Math.min(SECTIONS.length - 1, activeIndex))];
  const designs = section.designs.filter((design) => design.src);
  const gallery = useRef<HTMLDivElement>(null);
  const topics = useRef<HTMLDivElement>(null);
  const [galleryPosition, setGalleryPosition] = useState({ section: section.id, value: 0 });
  const position = galleryPosition.section === section.id ? galleryPosition.value : 0;

  useEffect(() => {
    if (gallery.current) gallery.current.scrollLeft = 0;
    // Scroll only the compact topic strip, never the full slide container.
    const strip = topics.current;
    const selected = strip?.querySelector<HTMLElement>(`[data-topic="${section.id}"]`);
    if (strip && selected && matchMedia("(max-width: 760px)").matches) {
      const left = selected.getBoundingClientRect().left - strip.getBoundingClientRect().left + strip.scrollLeft - (strip.clientWidth - selected.clientWidth) / 2;
      strip.scrollTo({ left, behavior: quiet ? "instant" : "smooth" });
    }
  }, [section.id, quiet]);

  const moveGallery = (direction: number) => gallery.current?.scrollBy({ left: direction * (gallery.current.clientWidth * 0.72), behavior: quiet ? "instant" : "smooth" });
  const updatePosition = () => {
    if (!gallery.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = gallery.current;
    setGalleryPosition({ section: section.id, value: scrollWidth <= clientWidth + 5 ? 0 : scrollLeft >= scrollWidth - clientWidth - 5 ? 2 : 1 });
  };

  return <section id="explore" className="deck-screen archive-screen" aria-label="TFC topics" inert={!active}>
    <div className="archive-heading"><span className="eyebrow">TFC 2026 / The guide</span><h1>Explore by <span>topic.</span></h1></div>
    <div className="archive-layout">
      <div className="topic-list" ref={topics} role="tablist" aria-label="TFC topics" data-no-slide>
        {SECTIONS.map((item, index) => <button key={item.id} type="button" role="tab" data-topic={item.id} aria-selected={activeIndex === index} aria-controls="topic-panel" onClick={() => onSelect(index)} className={activeIndex === index ? "selected" : ""}>
          <span className="topic-number">{item.no}</span><span className="topic-name">{item.title}</span><Plus size={17} className="topic-plus" aria-hidden />
        </button>)}
      </div>
      <div id="topic-panel" className="topic-panel" role="tabpanel" aria-label={section.title} style={{ background: section.bg, color: section.fg }}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={section.id} className="topic-inner" initial={quiet ? false : { opacity: 0, x: 46 }} animate={{ opacity: 1, x: 0 }} exit={quiet ? undefined : { opacity: 0, x: -46 }} transition={{ duration: quiet ? 0 : 0.38, ease: [0.22, 1, 0.36, 1] }}>
            <div className="topic-panel-heading"><div><span className="eyebrow">{section.no} / {section.kicker}</span><h2>{section.title}</h2></div>{designs.length > 1 && <div className="gallery-arrows"><button type="button" onClick={() => moveGallery(-1)} aria-label="Previous design" disabled={position === 0}><ArrowLeft size={18} /></button><button type="button" onClick={() => moveGallery(1)} aria-label="Next design" disabled={position === 2}><ArrowRight size={18} /></button></div>}</div>
            {designs.length > 0 && <div className="design-strip" ref={gallery} onScroll={updatePosition} aria-label={`${section.title} designs`} data-no-slide>{designs.map((design) => <DesignCard key={design.id} design={design} className="strip-card" rounded="rounded-xl" />)}</div>}
            <Details section={section} />
            <p className="topic-hint">{designs.length > 0 ? "Tap a design to see it full size." : "More coming soon."}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  </section>;
}
