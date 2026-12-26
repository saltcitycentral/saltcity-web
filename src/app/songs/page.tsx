import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Container from "@/components/ui/Container";
import HomeMotion from "@/components/home/HomeMotion";
import { ALBUMS, PROFILES, RELEASES, SINGLES, releaseDate, runningTime, type Release } from "./songsData";
import ListenLinks from "./ListenLinks";

export const metadata: Metadata = {
  title: "Songs",
  description: "Albums and singles from SaltWorship, the worship ministry of SaltCity Church. Listen on Spotify, Apple Music and YouTube Music.",
};

function meta(r: Release) {
  const year = r.released.slice(0, 4);
  return r.tracks.length > 1 ? `${year} · ${r.tracks.length} songs · ${runningTime(r.tracks)}` : `${year} · ${r.tracks[0].length}`;
}

/** A cover with its title underneath. Albums open their own page; singles are played from here. */
function ReleaseCard({ r, i }: { r: Release; i: number }) {
  const isAlbum = r.kind === "Album";
  const cover = (
    <div className="relative aspect-square overflow-hidden bg-neutral-100">
      <Image
        src={r.cover}
        alt={`${r.title} cover`}
        fill
        sizes="(max-width: 640px) 100vw, 380px"
        quality={75}
        className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
      />
    </div>
  );
  return (
    <div>
      <div data-reveal="shutter" style={{ ["--d" as string]: i * 90 }}>
        {isAlbum ? (
          <Link href={`/songs/${r.id}`} aria-label={`${r.title}: see all songs`} className="group block">
            {cover}
          </Link>
        ) : (
          <a href={r.links.spotify} target="_blank" rel="noopener noreferrer" aria-label={`Play ${r.title} on Spotify`} className="group block">
            {cover}
          </a>
        )}
      </div>
      <div data-reveal style={{ ["--d" as string]: i * 90 + 120 }} className="mt-5">
        <h3 className="text-xl font-black leading-snug tracking-tight md:text-2xl">
          {r.title}
          {r.version ? <span className="font-bold text-black/45"> ({r.version})</span> : null}
        </h3>
        <p className="mt-1.5 text-base leading-relaxed text-black/65">{r.artist}</p>
        <p className="mt-1 text-xs font-bold uppercase tracking-[0.18em] text-black/40">{meta(r)}</p>
        <div className="mt-5">
          {isAlbum ? (
            <Link href={`/songs/${r.id}`} className="sc-link text-sm">
              See all {r.tracks.length} songs
              <span aria-hidden="true">→</span>
            </Link>
          ) : (
            <ListenLinks links={r.links} />
          )}
        </div>
      </div>
    </div>
  );
}

const SECTIONS = [
  { title: "Albums", description: "Full recordings from our worship gatherings.", releases: ALBUMS },
  { title: "Singles", description: "Songs released on their own.", releases: SINGLES },
];

export default function SongsPage() {
  const latest = [...RELEASES].sort((a, b) => b.released.localeCompare(a.released))[0];

  return (
    <main data-home>
      {/* Opening */}
      <section className="bg-white">
        <Container>
          <div className="pb-14 pt-16 md:pb-20 md:pt-24">
            <div className="sc-fade text-xs font-bold uppercase tracking-[0.28em] text-black/50" style={{ ["--i" as string]: 0 }}>
              SaltWorship
            </div>
            <h1 className="mt-5 text-[clamp(3.25rem,12.5vw,11rem)] font-black leading-[0.86] tracking-tight">
              <span className="sc-line" style={{ ["--i" as string]: 0 }}>
                <span>Songs</span>
              </span>
            </h1>
            <p className="sc-fade mt-8 max-w-[34rem] text-lg leading-relaxed text-black/70 md:text-xl" style={{ ["--i" as string]: 2 }}>
              Worship from SaltCity Church, recorded in our gatherings. Listen wherever you play music.
            </p>
            <nav aria-label="SaltWorship on other platforms" className="sc-fade mt-10 flex flex-wrap gap-x-8 gap-y-3" style={{ ["--i" as string]: 3 }}>
              {PROFILES.map((p) => (
                <a key={p.label} href={p.href} target="_blank" rel="noopener noreferrer" className="sc-link text-sm">
                  {p.label}
                  <span aria-hidden="true">↗</span>
                </a>
              ))}
            </nav>
          </div>
        </Container>
      </section>

      {/* Newest release */}
      <section className="bg-black text-white">
        <Container>
          <div className="grid items-center gap-12 py-20 md:grid-cols-12 md:gap-16 md:py-28">
            <div className="md:col-span-5">
              <div data-reveal="shutter">
                <Link href={`/songs/${latest.id}`} aria-label={`${latest.title}: see all songs`} className="group block">
                  <div className="relative aspect-square overflow-hidden bg-neutral-900">
                    <Image
                      src={latest.cover}
                      alt={`${latest.title} cover`}
                      fill
                      priority
                      sizes="(max-width: 768px) 100vw, 40vw"
                      quality={78}
                      className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                    />
                  </div>
                </Link>
              </div>
            </div>
            <div className="md:col-span-7">
              <div data-reveal className="text-xs font-bold uppercase tracking-[0.28em] text-white/55">
                Latest {latest.kind.toLowerCase()} · {releaseDate(latest.released)}
              </div>
              <h2 data-reveal style={{ ["--d" as string]: 60 }} className="mt-5 text-[clamp(2.75rem,7vw,6rem)] font-black leading-[0.92] tracking-tight">
                {latest.title}
              </h2>
              <p data-reveal style={{ ["--d" as string]: 100 }} className="mt-5 text-lg font-bold text-white/85">
                {latest.version ? `${latest.version} · ` : ""}
                {latest.artist}
              </p>
              <p data-reveal style={{ ["--d" as string]: 140 }} className="mt-5 max-w-[34rem] text-lg leading-relaxed text-white/70">
                {latest.description}
              </p>
              <div data-reveal style={{ ["--d" as string]: 180 }} className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
                {latest.links.spotify ? (
                  <a
                    href={latest.links.spotify}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full bg-white px-8 py-4 text-sm font-bold text-black transition hover:bg-white/90"
                  >
                    Listen on Spotify
                  </a>
                ) : null}
                <ListenLinks links={latest.links} skip={["spotify"]} />
                <Link href={`/songs/${latest.id}`} className="sc-link text-sm text-white">
                  All {latest.tracks.length} songs
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {SECTIONS.map((s, idx) => (
        <section key={s.title} id={s.title.toLowerCase()} className="scroll-mt-24 border-t border-black/10 bg-white">
          <Container>
            <div className="grid gap-10 py-20 md:grid-cols-12 md:gap-16 md:py-28">
              <div className="md:col-span-4">
                <div className="md:sticky md:top-32">
                  <div data-reveal className="text-xs font-bold tabular-nums tracking-[0.2em] text-black/40">
                    0{idx + 1}
                  </div>
                  <h2 data-reveal style={{ ["--d" as string]: 60 }} className="mt-4 text-[clamp(2.25rem,4.4vw,3.75rem)] font-black leading-[0.95] tracking-tight">
                    {s.title}
                  </h2>
                  <p data-reveal style={{ ["--d" as string]: 120 }} className="mt-5 max-w-[24rem] text-lg leading-relaxed text-black/65">
                    {s.description}
                  </p>
                </div>
              </div>
              <div className="md:col-span-8">
                <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2">
                  {s.releases.map((r, i) => (
                    <ReleaseCard key={r.id} r={r} i={i} />
                  ))}
                </div>
              </div>
            </div>
          </Container>
        </section>
      ))}

      {/* Closing */}
      <section className="bg-black text-white">
        <Container>
          <div className="py-24 md:py-32">
            <h2 data-reveal className="max-w-[14ch] text-[clamp(2.5rem,6vw,5rem)] font-black leading-[0.95] tracking-tight">
              Never Miss a New Song
            </h2>
            <p data-reveal style={{ ["--d" as string]: 80 }} className="mt-7 max-w-[32rem] text-lg leading-relaxed text-white/75">
              Follow SaltWorship on your music app, or subscribe on YouTube for videos and live worship.
            </p>
            <div data-reveal style={{ ["--d" as string]: 160 }} className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
              <a
                href="https://www.youtube.com/@saltworshiptv?sub_confirmation=1"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-white px-8 py-4 text-sm font-bold text-black transition hover:bg-white/90"
              >
                Subscribe on YouTube
              </a>
              {PROFILES.slice(0, 3).map((p) => (
                <a key={p.label} href={p.href} target="_blank" rel="noopener noreferrer" className="sc-link text-sm text-white">
                  {p.label}
                  <span aria-hidden="true">↗</span>
                </a>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <HomeMotion />
    </main>
  );
}
