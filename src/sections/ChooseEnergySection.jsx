import { useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { useMediaQuery } from "react-responsive";
import gsap from "gsap";
import { flavorlists } from "../constants";
import { motion } from "../utils/motion";

const ChooseEnergySection = () => {
  const reduceMotion = useMediaQuery({ query: "(prefers-reduced-motion: reduce)" });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const sectionRef = useRef(null);
  const canRefs = useRef([]);
  const detailRef = useRef(null);
  const selectedFlavor = flavorlists[selectedIndex];

  // The navbar flavor links select the matching can
  useEffect(() => {
    const onSelect = (event) => {
      const index = flavorlists.findIndex((flavor) => flavor.name === event.detail);
      if (index !== -1) setSelectedIndex(index);
    };

    window.addEventListener("select-flavor", onSelect);
    return () => window.removeEventListener("select-flavor", onSelect);
  }, []);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      gsap.to(section, {
        "--energy-glow": selectedFlavor.glowColor,
        duration: reduceMotion ? 0 : 0.55,
        overwrite: "auto",
        ease: motion.ease.microInteraction,
      });

      canRefs.current.forEach((can, index) => {
        if (!can) return;

        gsap.to(can, {
          autoAlpha: index === selectedIndex ? 1 : 0,
          xPercent: index === selectedIndex ? 0 : 20,
          yPercent: index === selectedIndex ? 0 : 4,
          scale: index === selectedIndex ? 1 : 0.82,
          rotate: index === selectedIndex ? 0 : -3,
          duration: reduceMotion ? 0 : index === selectedIndex ? 0.65 : 0.32,
          ease: motion.ease.entrance,
          overwrite: true,
        });
      });

      gsap.fromTo(
        detailRef.current,
        { autoAlpha: reduceMotion ? 1 : 0, y: reduceMotion ? 0 : 18 },
        {
          autoAlpha: 1,
          y: 0,
          duration: reduceMotion ? 0 : 0.48,
          ease: motion.ease.entrance,
          overwrite: true,
        },
      );
    },
    { scope: sectionRef, dependencies: [selectedIndex, reduceMotion] },
  );

  return (
    <section
      id="choose-energy"
      ref={sectionRef}
      className="choose-energy-section"
    >
      <div className="choose-energy-inner">
        <div className="choose-energy-copy">
          <p className="choose-energy-kicker">Choose Your Energy</p>
          <h2>
            Pick the charge
            <span>for your next mode.</span>
          </h2>
        </div>

        <div className="choose-energy-stage">
          <span className="energy-backdrop" aria-hidden="true">
            {selectedFlavor.name}
          </span>
          <div className="choose-energy-glow" aria-hidden="true" />
          {flavorlists.map((flavor, index) => (
            <img
              key={flavor.name}
              ref={(node) => {
                canRefs.current[index] = node;
              }}
              src={`/images/${flavor.drink}`}
              alt={flavor.name}
              loading="lazy"
              decoding="async"
              className="choose-energy-can"
              draggable="false"
            />
          ))}
        </div>

        <div className="choose-energy-panel">
          <div ref={detailRef} className="choose-energy-details" aria-live="polite" aria-atomic="true">
            <p className="choose-energy-label">Selected flavor</p>
            <h3 style={{ color: selectedFlavor.accent }}>{selectedFlavor.name}</h3>
            <div className="choose-energy-notes">
              {selectedFlavor.notes.map((note) => (
                <span key={note}>{note}</span>
              ))}
            </div>
            <div className="choose-energy-best">
              <span>Best For</span>
              <p>{selectedFlavor.bestFor}</p>
            </div>
          </div>

          <div className="choose-energy-selector" aria-label="Choose a Monster flavor">
            {flavorlists.map((flavor, index) => (
              <button
                key={flavor.name}
                type="button"
                className="choose-energy-option"
                aria-pressed={selectedIndex === index}
                aria-label={`Select ${flavor.name}`}
                onClick={() => {
                  if (selectedIndex !== index) setSelectedIndex(index);
                }}
                style={{ "--option-accent": flavor.glowColor }}
              >
                <span className="choose-energy-swatch" aria-hidden="true" />
                <span>{flavor.name}</span>
              </button>
            ))}
          </div>

          <a href="#energy-profile" className="choose-energy-next">
            Compare the energy profile
          </a>
        </div>
      </div>
    </section>
  );
};

export default ChooseEnergySection;
