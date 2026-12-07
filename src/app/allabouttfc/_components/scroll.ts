/** Where an element sits on the page, ignoring any animation moving it. */
function pageTop(el: HTMLElement) {
  let top = 0;
  for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) top += n.offsetTop;
  return top;
}

/** Glide to an element (or the top) with the browser's own smooth scroll. */
export function scrollToElement(el: HTMLElement | "top", offset = -16) {
  const top = el === "top" ? 0 : pageTop(el) + offset;
  window.scrollTo({ top, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}
