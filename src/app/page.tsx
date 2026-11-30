import HeroStill from "@/components/home/HeroStill";
import HomeLoader from "@/components/home/HomeLoader";
import HomeMotion from "@/components/home/HomeMotion";
import NextSteps from "@/components/home/NextSteps";
import NewHere from "@/components/home/NewHere";
import CityBuildersStrip from "@/components/home/CityBuildersStrip";
import ListenToSermons from "@/components/home/BibleApp";
import OpenNetworkStrip from "@/components/layout/OpenNetworkStrip";
import ConventionStrip from "@/components/home/ConventionStrip";
import { HOMEPAGE_UNTIL } from "@/app/tfc/data";

// Rebuilt hourly, so the convention comes off the homepage on its own once
// HOMEPAGE_UNTIL has passed (must be a literal for Next).
export const revalidate = 3600;

/** Whether the homepage is carrying The Faith Convention right now. */
function conventionSeason() {
  return Date.now() < new Date(HOMEPAGE_UNTIL).getTime();
}

export default function Home() {
  const convention = conventionSeason();

  return (
    <main data-home>
      <HomeLoader />
      <HeroStill convention={convention} />
      {convention ? <ConventionStrip /> : null}
      <NextSteps />
      <NewHere />
      <CityBuildersStrip />
      <ListenToSermons />
      <OpenNetworkStrip />
      <HomeMotion />
    </main>
  );
}
