import Image from "next/image";
import Link from "next/link";
import Container from "@/components/ui/Container";
import Countdown from "@/app/tfc/Countdown";
import { CALENDAR_URL, END, START, VENUE_ADDRESS, VENUE_NAME } from "@/app/tfc/data";

/**
 * The Faith Convention, in its own colours, straight after the homepage hero
 * while the convention is coming up or running. The homepage stops rendering
 * it a week after the convention closes (HOMEPAGE_UNTIL in the TFC data).
 */
export default function ConventionStrip() {
  return (
    <section aria-label="The Faith Convention 2026" className="relative overflow-hidden bg-[#170504] text-white">
      <Container>
        <div className="grid items-center gap-12 py-20 md:grid-cols-12 md:gap-14 md:py-28">
          <div className="md:col-span-7">
            <div data-reveal className="tfc-label">
              The Faith Convention 2026
            </div>

            <h2
              data-reveal
              style={{ ["--d" as string]: 80 }}
              className="mt-6 text-[clamp(3.6rem,11vw,9rem)] font-black leading-[0.84] tracking-tight"
            >
              MULTIPLY
            </h2>

            <p
              data-reveal
              style={{ ["--d" as string]: 140 }}
              className="mt-7 max-w-[30rem] text-xl font-bold leading-snug sm:text-2xl"
            >
              Our prophetic entrance into the New Year.
            </p>
            <p
              data-reveal
              style={{ ["--d" as string]: 180 }}
              className="mt-3 text-base font-medium leading-[1.45] text-white/70"
            >
              8–13 December · {VENUE_NAME}, {VENUE_ADDRESS}
            </p>

            <div data-reveal style={{ ["--d" as string]: 220 }} className="mt-9">
              <Countdown start={START} end={END} />
            </div>

            <div
              data-reveal
              style={{ ["--d" as string]: 260 }}
              className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-4"
            >
              <Link href="/tfc" className="tfc-btn">
                <span>See the convention</span>
              </Link>
              <a href={CALENDAR_URL} target="_blank" rel="noopener noreferrer" className="tfc-btn tfc-btn-line">
                <span>Add to calendar</span>
              </a>
            </div>
          </div>

          <div className="md:col-span-5">
            <Link
              href="/tfc"
              aria-label="See The Faith Convention"
              data-reveal="shutter"
              style={{ ["--d" as string]: 120 }}
              className="block"
            >
              <div
                className="tfc-photo relative mx-auto aspect-[4/5] w-full max-w-[26rem]"
                style={{ clipPath: "polygon(0 4%, 100% 0, 100% 96%, 0 100%)" }}
              >
                <div data-parallax="0.25" className="absolute inset-x-0 -inset-y-[8%]">
                  <Image
                    src="/images/tfc/web/partner.jpg"
                    alt="A member holding the MULTIPLY banner overhead"
                    fill
                    sizes="(max-width: 768px) 90vw, 420px"
                    quality={78}
                    className="object-cover"
                    style={{ objectPosition: "50% 20%" }}
                  />
                </div>
              </div>
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
