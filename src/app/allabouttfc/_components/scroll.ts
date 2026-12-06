import type Lenis from "lenis";

declare global {
  interface Window {
    __tfcLenis?: Lenis;
  }
}

/** Glide to an element (or the top), with or without smooth scrolling. */
export function scrollToElement(el: HTMLElement | "top", offset = -16) {
  const lenis = window.__tfcLenis;
  if (lenis) {
    lenis.scrollTo(el === "top" ? 0 : el, { offset: el === "top" ? 0 : offset, duration: 1.2, force: true });
    return;
  }
  const top = el === "top" ? 0 : el.getBoundingClientRect().top + window.scrollY + offset;
  window.scrollTo({ top, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}
