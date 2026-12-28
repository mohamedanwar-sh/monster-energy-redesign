import { useState } from "react";
import { flavorlists } from "../constants";
import Footer from "../components/Footer";
import ChooseEnergySection from "./ChooseEnergySection";
import FlavorSection from "./FlavorSection";
import FlavorFinder from "./FlavorFinder";
import MessageSection from "./MessageSection";
import TestimonialSection from "./TestimonialSection";

const EnergyBand = ({ lineup = false }) => {
  const label = lineup ? "flavor marquee" : "marquee";
  const [paused, setPaused] = useState(false);
  return (
    <div className={lineup ? "energy-band lineup-band" : "energy-band"}>
      <div className="band-track" aria-hidden="true">
        {[0, 1].map((copy) => (
          <span key={copy} className={copy ? "motion-reduce:hidden" : undefined}>
            {lineup ? flavorlists.map(flavor => (
              <span key={flavor.name} style={{ color: flavor.accent }}>
                {flavor.name} ✦{" "}
              </span>
            )) : (
              <>Unleash the Beast<span className="motion-reduce:hidden"> ✦ Choose your energy ✦ Keep the energy moving ✦</span></>
            )}
          </span>
        ))}
      </div>
      <button
        type="button"
        aria-label={(paused ? "Play " : "Pause ") + label}
        aria-pressed={paused}
        onClick={() => setPaused(!paused)}
      >
        <span aria-hidden="true">{paused ? "▶" : "Ⅱ"}</span>
      </button>
    </div>
  );
};

const DeferredSections = () => (
  <>
    <MessageSection />
    <FlavorSection />
    <EnergyBand lineup />
    <ChooseEnergySection />
    <EnergyBand />
    <TestimonialSection />
    <FlavorFinder />
    <Footer />
  </>
);

export default DeferredSections;
