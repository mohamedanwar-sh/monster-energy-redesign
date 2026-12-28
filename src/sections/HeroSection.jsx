import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useEffect, useRef, useState } from "react";
import { useMediaQuery } from "react-responsive";
import { motion } from "../utils/motion";

const HeroSection = ({ introComplete }) => {
  const reduceMotion = useMediaQuery({ query: "(prefers-reduced-motion: reduce)" });
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const heroVideo = section.querySelector(".hero-video");
      if (reduceMotion) return;
      gsap.to(heroVideo, {
        scale: 1.04,
        yPercent: 8,
        ease: motion.ease.scrollScrub,
        scrollTrigger: {
          trigger: section,
          start: "1% top",
          end: "bottom top",
          scrub: motion.scrub,
        },
      });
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

    if (reduceMotion || !introComplete) {
      video.pause();
      return;
    }
    video.play().catch(() => {});
  }, [shouldLoadVideo, reduceMotion, introComplete]);

  return (
    <section id="top" ref={sectionRef} className="bg-main-bg" data-testid="hero-section">
      <div className="hero-container">
        <video
          ref={videoRef}
          autoPlay={introComplete && !reduceMotion}
          loop
          muted
          playsInline
          preload="auto"
          poster="/videos/posters/zaza-poster.webp"
          className="hero-video absolute inset-0 h-full w-full object-cover"
          aria-label="Monster Energy hero video"
          src={shouldLoadVideo && !reduceMotion ? "/videos/drift-snap.mp4" : undefined}
        />

        <div className="hero-copy">
          <p>Monster Energy Redesign Concept</p>
          <h1>Unleash a sharper <em>energy</em> experience.</h1>
          <span>
            A premium landing page concept for Monster fans, built around bold
            motion, flavor discovery, product energy, and creator reviews.
          </span>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
