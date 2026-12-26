import { PLATFORMS, type Links } from "./songsData";

/** "Spotify ↗  Apple Music ↗  YouTube Music ↗", for whichever links a song or album has. */
export default function ListenLinks({
  links,
  skip = [],
  small = false,
  label,
}: {
  links: Links;
  skip?: (keyof Links)[];
  small?: boolean;
  /** Read out with each link, e.g. the song title. */
  label?: string;
}) {
  const items = PLATFORMS.filter((p) => links[p.key] && !skip.includes(p.key));
  if (!items.length) return null;
  return (
    <span className={`flex flex-wrap items-center ${small ? "gap-x-5 gap-y-1.5" : "gap-x-6 gap-y-2"}`}>
      {items.map((p) => (
        <a
          key={p.key}
          href={links[p.key]}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label ? `${label} on ${p.label}` : undefined}
          className={`sc-link ${small ? "text-[13px]" : "text-sm"}`}
        >
          {p.label}
          <span aria-hidden="true">↗</span>
        </a>
      ))}
    </span>
  );
}
