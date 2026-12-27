import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useEffect, useRef, useState } from "react";
import { useMediaQuery } from "react-responsive";
import { motion } from "../utils/motion";

import { flavorlists } from "../constants";
import { selectFlavor } from "../utils/selectFlavor";

const HeroSection = () => {
  const reduceMotion = useMediaQuery({ query: "(prefers-reduced-motion: reduce)" });
  const [index, setIndex] = useState(0);
  const flavor = flavorlists[index];
  const step = delta => setIndex(i => (i + delta + flavorlists.length) % flavorlists.length);
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const heroVideo = section.querySelector(".hero-video");
      const heroTexture = section.querySelector(".hero-texture");
      const heroCopy = section.querySelector(".hero-copy");
      const heroActions = section.querySelector(".hero-actions");
      const heroScrollCue = section.querySelector(".hero-scroll-cue");

      if (reduceMotion) return;
      gsap.fromTo(
        [heroCopy, heroActions, heroScrollCue],
        { autoAlpha: 0, y: 24 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.85,
          stagger: 0.08,
          delay: 0.15,
          ease: motion.ease.entrance,
        },
      );

      const heroTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "1% top",
          end: "bottom top",
          scrub: motion.scrub,
        },
      });

      heroTl
        .to(".hero-product", { yPercent: -16, ease: motion.ease.scrollScrub })
        .to(heroVideo, {
          scale: 1.04,
          yPercent: 8,
          ease: motion.ease.scrollScrub,
        }, "<")
        .to(
          heroTexture,
          {
            yPercent: -6,
            opacity: 0.35,
            ease: motion.ease.scrollScrub,
          },
          "<",
        );
    },
    { scope: sectionRef, dependencies: [reduceMotion], revertOnUpdate: true },
  );

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !("IntersectionObserver" in window)) {
      setShouldLoadVideo(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;

        setShouldLoadVideo(true);
        observer.disconnect();
      },
      { rootMargin: "0px" },
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!shouldLoadVideo) return;

    const video = videoRef.current;
    if (!video) return;

    if (reduceMotion) {
      video.pause();
      return;
    }
    video.load();
    video.play().catch(() => {});
  }, [shouldLoadVideo, reduceMotion]);

  return (
    <section id="top" ref={sectionRef} className="bg-main-bg" data-testid="hero-section">
      <div className="hero-container" style={{ "--hero-accent": flavor.accent }}>
        <div className="absolute inset-0 z-1 overflow-hidden pointer-events-none">
          <img
            src="/images/texture.webp"
            alt=""
            aria-hidden="true"
            fetchPriority="high"
            decoding="async"
            className="hero-texture w-full h-full object-cover opacity-50 md:opacity-45"
            style={{ mixBlendMode: "luminosity" }}
          />

          <video
            ref={videoRef}
            autoPlay={!reduceMotion}
            loop
            muted
            playsInline
            preload="metadata"
            poster="/videos/posters/zaza-poster.webp"
            className="hero-video absolute top-0 h-full object-cover"
            aria-label="Monster Energy hero video"
          >
            {shouldLoadVideo && !reduceMotion && (
              <>
                <source src="/videos/zaza.webm" type="video/webm" />
                <source src="/videos/zaza.mp4" type="video/mp4" />
              </>
            )}
          </video>

          {/* vignette — darkens edges only, centre stays bright */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(0deg, #000 0%, transparent 69%), linear-gradient(90deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.76) 45%, rgba(0,0,0,0.18) 100%), radial-gradient(ellipse at center, transparent 38%, rgba(0,0,0,0.62) 100%)",
            }}
          />
        </div>

        <div className="hero-content">
          <div className="hero-copy">
            <p>Monster Energy Redesign Concept</p>
            <h1>Unleash a sharper <em>energy</em> experience.</h1>
            <span>
              A premium landing page concept for Monster fans, built around bold
              motion, flavor discovery, product energy, and creator reviews.
            </span>
          </div>

          <div className="hero-actions" aria-label="Primary page actions">
            <a href="#flavors">Explore flavors</a>
            <a href="#testimonials">Watch reviews</a>
          </div>

          <a href="#about" className="hero-scroll-cue" aria-label="Scroll to brand story">
            <span>Scroll the drop</span>
            <i aria-hidden="true" />
          </a>
        </div>

        <div className="hero-showcase" role="group" aria-label="Flavor preview">
          <div className="hero-product" aria-hidden="true">
            <div className="hero-composition" key={flavor.name}
              style={{ backgroundImage: `url(/images/${flavor.bg})` }}>
              <img src={`/images/${flavor.drink}`} alt="" width="250" height="625" />
            </div>
          </div>
          <div className="hero-switch">
            <button type="button" aria-label="Previous flavor" onClick={() => step(-1)}>←</button>
            <a href="#choose-energy" onClick={() => selectFlavor(flavor.name)}
              aria-label={`View ${flavor.name} in Choose Your Energy`}>
              <span aria-hidden="true">0{index + 1} / 0{flavorlists.length}</span>
              <strong aria-live="polite" aria-atomic="true">{flavor.name} ↘</strong>
            </a>
            <button type="button" aria-label="Next flavor" onClick={() => step(1)}>→</button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
