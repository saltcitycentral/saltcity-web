/** Glide to an element (or the top) with the browser's own smooth scroll. */
export function scrollToElement(el: HTMLElement | "top", offset = -16) {
  const top = el === "top" ? 0 : el.getBoundingClientRect().top + window.scrollY + offset;
  window.scrollTo({ top, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}
