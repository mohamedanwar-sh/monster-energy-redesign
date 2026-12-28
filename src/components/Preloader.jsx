import { createPortal } from "react-dom";
import { useEffect, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { useMediaQuery } from "react-responsive";
import gsap from "gsap";
import { motion } from "../utils/motion";
import { gridIntro, introShots, introFilms, useIntroReel } from "../constants";

function StartingGrid() {
  return (
    <div className="race-stage" aria-hidden="true">
      <div className="race-dial" />
      <div className="race-count">
        <span>0</span>
        <img src={introShots[0]} alt="" fetchPriority="high" />
        <div className="race-reel">
          {[3, 2, 1].map(n => <span key={n}>{n}</span>)}
        </div>
      </div>
      <div className="race-lights"><i /><i /><i /></div>
    </div>
  );
}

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
    if (gridIntro) {
      tl.from(".race-count img", { scale: 1.5, opacity: 0, duration: 0.32 }, 0)
        .fromTo(".race-count img", { rotation: -10 }, { rotation: 5, duration: 1.55, ease: "none" }, 0)
        .from(".race-dial", { rotation: -110, opacity: 0, duration: 1.55 }, 0)
        .to(".race-lights i", { backgroundColor: "#adfa11", duration: 0.1, stagger: 0.5 }, 0.08)
        .to(".race-reel span", { yPercent: -100, duration: 0.22 }, 0.48)
        .to(".race-reel span", { yPercent: -200, duration: 0.22 }, 0.98);
      return;
    }
    const reel = root.querySelector(".intro-reel");
    let timer;
    const start = () => {
      clearTimeout(timer);
      reel.removeEventListener("playing", start);
      onReelReady(true);
      tl.play();
    };
    if (reel) {
      // Reserve bandwidth for the first clip, but never trap users on a stalled video.
      tl.pause();
      reel.addEventListener("playing", start, { once: true });
      timer = setTimeout(start, 1800);
      // Autoplay can wait for visibility while the timeline is clipped.
      reel.play().catch(() => {});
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
      .to(".intro-frames", { scale: 1, duration: 1.25 }, 0)
      .to(".intro-claw", { opacity: 1, duration: 0.34 }, 1.26)
      .to(".intro-light", { opacity: 1, duration: 0.34 }, 0.65);
    return () => {
      clearTimeout(timer);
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
    if (gridIntro) {
      tl.call(onExitStart, [], end)
        .to(".race-count img", { scale: 1.45, rotation: -6, duration: 0.5, ease: "power3.in" }, end)
        .fromTo(root, { clipPath: "polygon(0 0, 120% 0, 100% 100%, 0 100%)" }, {
          clipPath: "polygon(0 0, 0 0, -20% 100%, 0 100%)",
          duration: 0.56, ease: "power3.inOut", onComplete,
        }, end + 0.14);
      tl.play();
      return;
    }
    // The transparent center exposes the live hero itself, so playback never restarts.
    tl.to(".intro-type, .intro-controls, .intro-brand, .intro-light", {
      opacity: 0, y: 12, duration: 0.24,
    }, end - 0.12)
      .call(onExitStart, [], end + 0.01)
      .set(".intro-veil", { opacity: 1 }, end + 0.04)
      .set(".intro-backdrop", { opacity: 0 }, end + 0.04)
      .to(".intro-frames", { opacity: 0, duration: 0.26, ease: "power2.inOut" }, end + 0.06)
      .to(".intro-veil", { scale: 14, duration: 0.84, ease: "expo.in" }, end + 0.04)
      .to(root, { opacity: 0, duration: 0.32, ease: "power1.inOut", onComplete }, end + 0.59);
    if (!tl.paused()) tl.play();
  }, { scope: root, dependencies: [isReady, reduced] });

  if (reduced) return null;
  return createPortal(
    <>
      {gridIntro ? <StartingGrid /> : <>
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
      </>}
      <div className="intro-controls">
        <span role="status">{isReady ? "Ready" : "Loading"}</span>
        <button type="button" onClick={onComplete}>Skip intro ↗</button>
      </div>
    </>,
    root,
  );
}
