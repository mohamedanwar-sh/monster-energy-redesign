import { useGSAP } from "@gsap/react";
import { flavorlists } from "../constants/index.js";
import gsap from "gsap";
import { useRef } from "react";
import { useMediaQuery } from "react-responsive";
import { selectFlavor } from "../utils/selectFlavor";
import { motion } from "../utils/motion";

const FlavorSlider = ({ reduceMotion }) => {
  const sliderRef = useRef(null);
  const isStacked = useMediaQuery({
    query: "(width < 80rem)",
  });

  useGSAP(
    () => {
      if (reduceMotion) return;
      const slider = sliderRef.current;
      const section = slider?.closest(".flavor-section");
      if (!slider || !section) return;

      const q = gsap.utils.selector(slider);
      const firstTitle = section.querySelector(".first-text-split");
      const flavorBand = section.querySelector(".flavor-text-scroll");
      const secondTitle = section.querySelector(".second-text-split");
      // Center the last card without counting overhanging artwork.
      const lastCard = slider.querySelector(".flavor-card:last-child");
      const distanceTo = (card) => card.offsetLeft + (card.offsetWidth - section.clientWidth) / 2;
      const travel = () => distanceTo(lastCard);
      let horizontalTl;

      // Desktop horizontal pin.
      if (!isStacked && travel() > 0) {
        horizontalTl = gsap.timeline({
          id: "flavor-scroll-tl",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: () => `+=${travel()}px`,
            scrub: motion.scrub,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
        horizontalTl.to(section.querySelector(".flavor-track"), {
          x: () => -travel(),
          ease: motion.ease.scrollScrub,
        });
      }

      if (!isStacked && firstTitle && flavorBand && secondTitle) {
        const titleTl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "bottom 80%",
            scrub: motion.scrub,
          },
        });

        titleTl
          .to(firstTitle, {
            xPercent: -30,
            ease: motion.ease.scrollScrub,
          })
          .to(
            flavorBand,
            { xPercent: -22, ease: motion.ease.scrollScrub },
            "<",
          )
          .to(
            secondTitle,
            { xPercent: -10, ease: motion.ease.scrollScrub },
            "<",
          );
      }

      q(".flavor-card").forEach((card) => {
        const bg = card.querySelector(".flavor-bg");
        const elements = card.querySelector(".flavor-elements");

        if (!isStacked && horizontalTl) {
          if (bg) {
            gsap.fromTo(
              bg,
              { yPercent: 30, autoAlpha: 0, scale: 1.08 },
              {
                yPercent: 0,
                autoAlpha: 1,
                scale: 1,
                duration: 1.2,
                ease: motion.ease.microInteraction,
                scrollTrigger: {
                  trigger: card,
                  start: "left 85%",
                  toggleActions: "play none none reverse",
                  containerAnimation: horizontalTl,
                },
              },
            );
          }

          if (elements) {
            gsap.fromTo(
              elements,
              { yPercent: 20, autoAlpha: 0 },
              {
                yPercent: 0,
                autoAlpha: 1,
                duration: 1,
                delay: 0.2,
                ease: motion.ease.microInteraction,
                scrollTrigger: {
                  trigger: card,
                  start: "left 85%",
                  toggleActions: "play none none reverse",
                  containerAnimation: horizontalTl,
                },
              },
            );
          }

          return;
        }

        if (bg) {
          gsap.fromTo(
            bg,
            { yPercent: 25, autoAlpha: 0, scale: 1.06 },
            {
              yPercent: 0,
              autoAlpha: 1,
              scale: 1,
              duration: 1.2,
              ease: motion.ease.microInteraction,
              scrollTrigger: {
                trigger: card,
                start: "top 88%",
                toggleActions: "play none none reverse",
              },
            },
          );
        }

        if (elements) {
          gsap.fromTo(
            elements,
            { yPercent: 15, autoAlpha: 0 },
            {
              yPercent: 0,
              autoAlpha: 1,
              duration: 1,
              ease: motion.ease.microInteraction,
              scrollTrigger: {
                trigger: card,
                start: "top 88%",
                toggleActions: "play none none reverse",
              },
            },
          );
        }
      });

      // The pinned track moves horizontally as the page scrolls vertically.
      // Native Tab navigation alone cannot reveal an offscreen card.
      if (!horizontalTl) return;
      const revealCard = (event) => {
        const card = event.target.closest(".flavor-card");
        if (!card?.matches(":focus-visible")) return;
        const trigger = horizontalTl.scrollTrigger;
        window.scrollTo({ top: trigger.start + distanceTo(card), behavior: "instant" });
        trigger.update();
        trigger.getTween()?.progress(1);
      };
      slider.addEventListener("focusin", revealCard);
      return () => slider.removeEventListener("focusin", revealCard);
    },
    { dependencies: [isStacked, reduceMotion], scope: sliderRef, revertOnUpdate: true },
  );

  return (
    <div ref={sliderRef} className="slider-wrapper bg-black">
      <div className="flavors">
        {flavorlists.map((flavor) => (
          <a
            key={flavor.name}
            className="flavor-card"
            style={{ "--flavor-accent": flavor.accent }}
            href="#choose-energy"
            aria-label={`Choose ${flavor.name}`}
            onClick={() => selectFlavor(flavor.name)}
            onKeyDown={(event) => {
              if (event.key !== " ") return;
              event.preventDefault();
              if (!event.repeat) event.currentTarget.click();
            }}
          >
            <div className={`flavor-art ${flavor.rotation}`}>
              {/* Backdrop — animated: float up + fade in */}
              {flavor.bg && (
                <img
                  src={`/images/${flavor.bg}`}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="flavor-bg absolute bottom-0 w-full max-w-full object-contain"
                  style={{ opacity: reduceMotion ? 1 : 0 }}
                />
              )}

              {/* Product image */}
              <img
                src={`/images/${flavor.drink}`}
                alt={flavor.name}
                loading="lazy"
                decoding="async"
                className="drinks"
              />

              {/* elements — animated: float up + fade in after bg */}
              {flavor.elements && (
                <img
                  src={`/images/${flavor.elements}`}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="flavor-elements elements"
                  style={{ opacity: reduceMotion ? 1 : 0 }}
                />
              )}
            </div>
            <h3>{flavor.name}</h3>
            <ul className="flavor-notes">
              {flavor.notes.map((note) => <li key={note}>{note}</li>)}
            </ul>
            <span className="flavor-action" aria-hidden="true">
              <span className="tap-label">Tap to choose</span>
              <span className="desktop-label">Choose flavor</span>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 12h17m-7-7 7 7-7 7" />
              </svg>
            </span>
          </a>
        ))}
      </div>
    </div>
  );
};

export default FlavorSlider;
