import { createPortal } from "react-dom";
import { useEffect, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { useMediaQuery } from "react-responsive";
import gsap from "gsap";
import { motion } from "../utils/motion";
import { introShots, introFilms, useIntroReel } from "../constants";

export default function Preloader({ isReady, onReelReady, onExitStart, onComplete }) {
  const root = document.getElementById("intro");
  const timeline = useRef(null);
  const reduced = useMediaQuery({ query: "(prefers-reduced-motion: reduce)" });

  useEffect(() => {
    const skip = event => {
      if (event.key === "Escape") onComplete();
    };
    window.addEventListener("keydown", skip);
    return () => window.removeEventListener("keydown", skip);
  }, [onComplete]);

  useGSAP(() => {
    if (reduced) return;
    const tl = gsap.timeline({ defaults: { ease: motion.ease.entrance } });
    timeline.current = tl;
    const reel = root.querySelector(".intro-reel");
    let timer;
    const start = () => {
      clearTimeout(timer);
      timer = null;
      reel.removeEventListener("playing", start);
      onReelReady(true);
      tl.play();
    };
    if (reel) {
      // Reserve bandwidth for the first clip, but never trap users on a stalled video.
      tl.pause();
      reel.addEventListener("playing", start, { once: true });
      timer = setTimeout(start, 900);
      // Autoplay can wait for visibility while the timeline is clipped.
      reel.play().catch(() => {
        if (root.isConnected && timer) start();
      });
    }
    tl.from(".intro-title span", { yPercent: 115, duration: 0.36 }, 0);
    if (useIntroReel) {
      tl.from(".intro-reel", { clipPath: "inset(0 0 100% 0)", duration: 0.42 }, 0);
    } else {
      tl.from(".intro-cut", {
        clipPath: "inset(0 0 100% 0)", duration: 0.35, stagger: 0.14, ease: "power3.inOut",
      }, 0.09)
        .from(".intro-cut img", { opacity: 0, duration: 0.24, stagger: 0.14 }, 0.23)
        .from(".intro-cut img", { scale: 1.25, duration: 1.05, stagger: 0.14 }, 0.08);
    }
    tl.from(".intro-impact", { scale: 1.32, opacity: 0, duration: 0.32 }, 0.56)
      .from(".intro-strike", { scaleX: 0, duration: 0.26 }, 0.7)
      .to(".intro-frames", { scale: 1, duration: 1.25, ease: "sine.inOut" }, 0)
      .to(".intro-claw", { opacity: 1, duration: 0.26 }, 1.16)
      .to(".intro-light", { opacity: 1, duration: 0.34 }, 0.65);
    return () => {
      clearTimeout(timer);
      timer = null;
      reel?.removeEventListener("playing", start);
    };
  }, { scope: root, dependencies: [reduced], revertOnUpdate: true });

  useGSAP(() => {
    if (!isReady) return;
    if (reduced) {
      onComplete();
      return;
    }
    // Append the exit only when assets settle. Slow loads hold on the finished title.
    const tl = timeline.current;
    const end = tl.duration();
    // The transparent center exposes the live hero itself, so playback never restarts.
    tl.to(".intro-type, .intro-controls, .intro-brand, .intro-light", {
      opacity: 0, y: 12, duration: 0.24,
    }, end - 0.12)
      .call(onExitStart, [], end - 0.08)
      .set(".intro-veil", { opacity: 1 }, end)
      .set(".intro-backdrop", { opacity: 0 }, end)
      // Keep the painted claw aligned with the opening as both accelerate.
      .to(".intro-frames, .intro-veil", { scale: 14, duration: 0.64, ease: "power2.in" }, end)
      .to(".intro-frames", { opacity: 0, duration: 0.22, ease: motion.ease.microInteraction }, end)
      .to(root, { opacity: 0, duration: 0.32, ease: "power1.inOut", onComplete }, end + 0.32);
    if (!tl.paused()) tl.play();
  }, { scope: root, dependencies: [isReady, reduced] });

  if (reduced) return null;
  return createPortal(
    <>
      {createPortal(
        <>
          {useIntroReel ? (
            <video className="intro-reel" src="/videos/claw-motion.mp4" muted playsInline loop />
          ) : introShots.map((src, i) => (
            <div key={src} className="intro-cut">
              <img src={src} style={{ objectPosition: introFilms[i].focus }} alt="" fetchPriority="high" />
            </div>
          ))}
          <div className="intro-claw" />
        </>,
        root.querySelector(".intro-frames"),
      )}
      <div className="intro-type" aria-hidden="true">
        <div className="intro-title"><span>Unleash</span></div>
        <div className="intro-impact">The Beast<span>.</span></div>
        <div className="intro-strike" />
      </div>
      <div className="intro-controls">
        <span role="status">{isReady ? "Ready" : "Loading"}</span>
        <button type="button" onClick={onComplete}>Skip intro ↗</button>
      </div>
    </>,
    root,
  );
}
