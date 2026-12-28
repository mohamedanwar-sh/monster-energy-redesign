import MonsterWorld from "./MonsterWorld";
import EnergyBuild from "./EnergyBuild";
import { useState } from "react";
import Footer from "../components/Footer";
import BenefitSection from "./BenefitSection";
import ChooseEnergySection from "./ChooseEnergySection";
import EnergyProfileSection from "./EnergyProfileSection";
import FlavorSection from "./FlavorSection";
import FlavorFinder from "./FlavorFinder";
import MessageSection from "./MessageSection";
import TestimonialSection from "./TestimonialSection";

const EnergyBand = () => {
  const [paused, setPaused] = useState(false);
  return (
    <div className="energy-band">
      <div className="band-track" aria-hidden="true">
        {[0, 1].map((copy) => (
          <span key={copy} className={copy ? "motion-reduce:hidden" : undefined}>
            Unleash the Beast
            <span className="motion-reduce:hidden"> ✦ Choose your energy ✦ Keep the energy moving ✦</span>
          </span>
        ))}
      </div>
      <button
        type="button"
        aria-label={paused ? "Play marquee" : "Pause marquee"}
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
    <EnergyBuild />
    <FlavorSection />
    <ChooseEnergySection />
    <EnergyProfileSection />
    <BenefitSection />
    <FlavorFinder />
    <MonsterWorld />
    <EnergyBand />
    <TestimonialSection />
    <Footer />
  </>
);

export default DeferredSections;
