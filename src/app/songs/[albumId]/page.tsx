import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Container from "@/components/ui/Container";
import HomeMotion from "@/components/home/HomeMotion";
import NextPage from "@/app/who-we-are/NextPage";
import ListenLinks from "../ListenLinks";
import { RELEASES, getRelease, releaseDate, runningTime } from "../songsData";

type Props = { params: Promise<{ albumId: string }> };

export function generateStaticParams() {
  return RELEASES.map((r) => ({ albumId: r.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = getRelease((await params).albumId);
  if (!r) return { title: "Songs" };
  return {
    title: `${r.title}${r.version ? ` (${r.version})` : ""}`,
    description: `${r.description} ${r.artist}. Listen on Spotify, Apple Music and YouTube Music.`,
    openGraph: { images: [r.cover] },
  };
}

export default async function ReleasePage({ params }: Props) {
  const r = getRelease((await params).albumId);
  if (!r) notFound();

  // The closing link goes on to the next release, round to the first.
  const at = RELEASES.indexOf(r);
  const next = RELEASES[(at + 1) % RELEASES.length];

  return (
    <main data-home>
      {/* Opening */}
      <section className="bg-white">
        <Container>
          <div className="pb-16 pt-12 md:pb-24 md:pt-16">
            <Link href="/songs" className="sc-fade sc-link text-sm" style={{ ["--i" as string]: 0 }}>
              <span aria-hidden="true">←</span>
              All songs
            </Link>

            <div className="mt-10 grid items-end gap-10 md:mt-14 md:grid-cols-12 md:gap-16">
              <div className="md:col-span-5">
                <div className="sc-fade relative aspect-square overflow-hidden bg-neutral-100" style={{ ["--i" as string]: 1 }}>
                  <Image src={r.cover} alt={`${r.title} cover`} fill priority sizes="(max-width: 768px) 100vw, 40vw" quality={78} className="object-cover" />
                </div>
              </div>
              <div className="md:col-span-7">
                <div className="sc-fade text-xs font-bold uppercase tracking-[0.28em] text-black/50" style={{ ["--i" as string]: 1 }}>
                  {r.kind}
                  {r.version ? ` · ${r.version}` : ""}
                </div>
                <h1 className="mt-5 text-[clamp(2.75rem,8vw,7rem)] font-black leading-[0.9] tracking-tight">
                  <span className="sc-line" style={{ ["--i" as string]: 1 }}>
                    <span>{r.title}</span>
                  </span>
                </h1>
                <p className="sc-fade mt-6 text-lg font-bold" style={{ ["--i" as string]: 2 }}>
                  {r.artist}
                </p>
                <p className="sc-fade mt-2 text-xs font-bold uppercase tracking-[0.18em] text-black/45" style={{ ["--i" as string]: 2 }}>
                  {r.tracks.length > 1 ? `${r.tracks.length} songs · ` : ""}
                  {runningTime(r.tracks)} · Released {releaseDate(r.released)}
                </p>
                <p className="sc-fade mt-7 max-w-[34rem] border-t border-black/10 pt-6 text-lg leading-relaxed text-black/70" style={{ ["--i" as string]: 3 }}>
                  {r.description}
                </p>
                <div className="sc-fade mt-8 flex flex-wrap items-center gap-x-8 gap-y-4" style={{ ["--i" as string]: 4 }}>
                  {r.links.spotify ? (
                    <a
                      href={r.links.spotify}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full bg-black px-8 py-4 text-sm font-bold text-white transition hover:bg-black/85"
                    >
                      Listen on Spotify
                    </a>
                  ) : null}
                  <ListenLinks links={r.links} skip={["spotify"]} />
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Songs */}
      <section className="border-t border-black/10 bg-white">
        <Container>
          <div className="py-16 md:py-24">
            <h2 data-reveal className="text-xs font-bold uppercase tracking-[0.28em] text-black/50">
              {r.tracks.length > 1 ? "The songs" : "The song"}
            </h2>
            <ol className="mt-8 border-t border-black/10">
              {r.tracks.map((t, i) => (
                <li
                  key={t.title}
                  data-reveal
                  style={{ ["--d" as string]: Math.min(i, 6) * 40 }}
                  className="sc-step flex-wrap items-start sm:flex-nowrap sm:items-center"
                >
                  <span className="w-8 shrink-0 pt-1 text-xs font-bold tabular-nums tracking-[0.2em] text-black/40 sm:pt-0">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xl font-black leading-snug tracking-tight md:text-2xl">{t.title}</span>
                    {t.note ? <span className="mt-1 block text-sm text-black/55">{t.note}</span> : null}
                  </span>
                  <span className="flex basis-full flex-wrap items-center gap-x-6 gap-y-2 pl-14 sm:basis-auto sm:pl-0">
                    <span className="w-12 text-sm font-bold tabular-nums text-black/45">{t.length}</span>
                    <ListenLinks links={t.links} small label={t.title} />
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </section>

      <NextPage label={`Next · ${next.kind}`} title={next.title} href={`/songs/${next.id}`} />

      <HomeMotion />
    </main>
  );
}
