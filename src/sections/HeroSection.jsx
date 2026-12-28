import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useEffect, useRef, useState } from "react";
import { useMediaQuery } from "react-responsive";
import { flavorlists } from "../constants";

const HeroSection = ({ introComplete }) => {
  const reduceMotion = useMediaQuery({ query: "(prefers-reduced-motion: reduce)" });
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      if (reduceMotion) return;
      const stage = section.querySelector(".hero-container");
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          pin: stage,
          start: "top top",
          end: () => "+=" + window.innerHeight * 1.45,
          scrub: 0.28,
          invalidateOnRefresh: true,
        },
      });
      tl.to(".hero-copy", { opacity: 0, yPercent: -14, duration: 0.2 }, 0)
        .to(stage, { "--shade": 0, duration: 0.26 }, 0)
        .to(".hero-video", { scale: 1.15, duration: 0.48 }, 0)
        .fromTo(".claw-curtain", { opacity: 0, scale: 4.5 },
          { opacity: 1, scale: 1, duration: 0.32, ease: "power2.out" }, 0.08)
        .to(".claw-rim", { opacity: 0.32, duration: 0.14 }, 0.31)
        .to(".claw-rim", { opacity: 0, duration: 0.12 }, 0.53)
        .to(".claw-curtain", { scale: 9, duration: 0.38, ease: "power2.in" }, 0.56)
        .to(".claw-curtain", { opacity: 0, duration: 0.12 }, 0.82)
        .fromTo(".claw-lineup", { opacity: 0 }, { opacity: 1, duration: 0.22 }, 0.62)
        .from(".claw-lineup span", {
          yPercent: 35, scale: 0.6, opacity: 0, stagger: { each: 0.045, from: "center" },
          duration: 0.24, ease: "power2.out",
        }, 0.68);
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

        {!reduceMotion && (
          <div className="claw-transition" aria-hidden="true">
            <div className="claw-lineup">
              {[2, 1, 0, 3, 4].map((index, position) => {
                const flavor = flavorlists[index];
                return <span key={flavor.name} style={{
                  "--slot": position - 2,
                  "--depth": Math.abs(position - 2),
                  "--tint": flavor.accent,
                  backgroundImage: "url(/images/" + flavor.drink + ")",
                }} />;
              })}
            </div>
            <div className="claw-curtain" />
            <div className="claw-rim" />
          </div>
        )}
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
