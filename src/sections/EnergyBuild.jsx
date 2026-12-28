import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useMediaQuery } from "react-responsive";
import { motion } from "../utils/motion";
import "./energy-scenes.css";

const lines = [
  ["It starts", "with a sip."],
  ["Then something", "changes."],
  ["You feel it", "building."],
  ["Unleash", "the beast."],
];

// A continuous ribbon with two peaks framing the type.
const waves = Array.from({ length: 35 }, (_, index) => {
  const offset = index / 34;
  return Array.from({ length: 161 }, (_, i) => {
    const x = i / 160;
    const envelope = Math.sin(3 * Math.PI * x) ** 2;
    const y = Math.sin(x * 24 + offset * 2.7) * (0.12 + envelope) +
      Math.sin(x * 11 - offset * 3) * 0.4;
    return (i ? "L" : "M") + i * 10 + "," + (300 + y * 166).toFixed(1);
  }).join("");
});

export default function EnergyBuild() {
  const root = useRef(null);
  const reduced = useMediaQuery({ query: "(prefers-reduced-motion: reduce)" });
  useGSAP(() => {
    if (reduced) return;
    const frames = gsap.utils.toArray(".build-line", root.current);
    const tl = gsap.timeline({
      defaults: { ease: motion.ease.scrollScrub },
      scrollTrigger: {
        trigger: root.current, pin: true, start: "top top",
        end: () => "+=" + window.innerHeight * 2.2,
        scrub: 0.32, anticipatePin: 1,
      },
    });
    [1.25, 2.32, 3.18].forEach((at, i) => {
      tl.to(frames[i], { opacity: 0, yPercent: -18, scale: 1.13, duration: 0.26 }, at - 0.26)
        .fromTo(frames[i + 1], { opacity: 0, scale: 0.84, yPercent: 20 },
          { opacity: 1, scale: 1, yPercent: 0, duration: 0.26 }, at - 0.08);
    });
    tl.fromTo(".build-waves", { scaleY: 0.22, xPercent: -5 }, { scaleY: 1.3, xPercent: 5, duration: 4.2 }, 0)
      .fromTo(".build-meter i", { scaleX: 0 }, { scaleX: 1, duration: 4.2 }, 0)
      .fromTo(".build-splash", { opacity: 0, scale: 0.2 }, { opacity: 1, scale: 1, duration: 0.5, ease: motion.ease.entrance }, 3.2)
      .fromTo(".build-can", { scale: 0.3, rotation: -12, opacity: 0 },
        { scale: 1, rotation: 6, opacity: 1, duration: 0.28 }, 3.92)
      .to(frames[3], { scale: 4, opacity: 0, duration: 0.42, ease: "power2.in" }, 3.78);
  }, { scope: root, dependencies: [reduced], revertOnUpdate: true });

  return (
    <section ref={root} id="energy-build" aria-labelledby="build-title" className="energy-build">
      <h2 id="build-title" className="scene-label">Feel it building</h2>
      <svg aria-hidden="true" className="build-waves" viewBox="0 0 1600 600" preserveAspectRatio="none">
        {waves.map((d, i) => <path key={i} d={d} fill="none" stroke="currentColor"
          strokeWidth={i === 18 ? 3 : 1} opacity={i === 18 ? 1 : 0.42} />)}
      </svg>
      <div className="build-splash" aria-hidden="true" />
      {!reduced && <img className="build-can" src="/images/original-classic.webp" alt="" />}
      <div className="build-stage">
        {lines.map(([lead, end]) => (
          <p key={lead} className="build-line">{lead} <strong>{end}</strong></p>
        ))}
      </div>
      <div className="build-meter" aria-hidden="true"><i /></div>
    </section>
  );
}
