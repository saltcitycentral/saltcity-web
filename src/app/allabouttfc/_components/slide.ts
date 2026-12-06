import { SECTIONS } from "./data";

export const SLIDES = ["top", ...SECTIONS.map((section) => section.id), "declaration"] as string[];
export type SlideId = string;

export function goTo(id: SlideId) {
  window.dispatchEvent(new CustomEvent("tfc:navigate", { detail: id }));
}
