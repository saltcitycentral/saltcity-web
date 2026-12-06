import type { Metadata, Viewport } from "next";
import { LightboxProvider } from "./_components/Design";
import Experience from "./_components/Experience";
import Intro from "./_components/Intro";
import "./allabouttfc.css";

const TITLE = "All about TFC 2026 · MULTIPLY";
const DESCRIPTION =
  "The Faith Convention 2026, 8–13 December at the Centre of Discipleship, Warri. The designs, the schedule, how to prepare and how to take part.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "https://allabouttfc.com" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://allabouttfc.com",
    images: [{ url: "/images/allabouttfc/downloads/tfc-2026-about-flyer.jpg", width: 1200, height: 1500, alt: "The Faith Convention 2026" }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/images/allabouttfc/downloads/tfc-2026-about-flyer.jpg"] },
};

export const viewport: Viewport = { themeColor: "#12060a" };

/** A full-screen guide to the convention; the church header and footer stay off this page. */
export default function AllAboutTfc() {
  return (
    <div className="tfc-root">
      <LightboxProvider>
        {/* Covers the page until the intro decides whether to play. */}
        <div id="cover" className="cover" suppressHydrationWarning />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(sessionStorage.getItem('tfc26-site-intro-v2')!=='1'&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.getElementById('cover').style.display='block'}catch(e){}",
          }}
        />
        <Intro />
        <Experience />
      </LightboxProvider>
    </div>
  );
}
