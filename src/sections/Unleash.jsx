import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { motion } from "../utils/motion";

const rays = Array.from({ length: 32 }, (_, i) => i * 360 / 32);

export default function Unleash({ flavor, reduced }) {
  const cancelled = useRef(false);
  const root = useRef(null);
  const charge = useRef(null);
  const burst = useRef(null);
  const [phase, setPhase] = useState("idle");
  const revealed = phase === "revealed";
  const label = {
    idle: "Hold the claw or tap to reveal",
    charging: "Charging…",
    ready: "Release to unleash",
    revealed: "Reset reveal",
  }[phase];

  useGSAP(() => {
    if (reduced) return;
    charge.current = gsap.timeline({ paused: true, onComplete: () => setPhase("ready") })
      .to(".charge-arc", { strokeDashoffset: 0, duration: 1, ease: "none" }, 0)
      .to(".charge-halo", { scale: 1.6, opacity: 1, duration: 1 }, 0)
      .to(".charge-claw", { scale: 0.82, duration: 1 }, 0)
      .fromTo(".charge-dial .charge-rays", { scale: 1.5, opacity: 0 }, { scale: 0.7, opacity: 1, duration: 1 }, 0);
    burst.current = gsap.timeline({ paused: true, defaults: { ease: motion.ease.entrance } })
      .to(".charge-dial", { opacity: 0, scale: 1.45, duration: 0.32 }, 0)
      .fromTo(".charge-sparks", { opacity: 1, scale: 0.25 },
        { opacity: 0, scale: 1.7, duration: 0.72, ease: "power2.out" }, 0)
      .fromTo(".charge-art", { scale: 0.25, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.58 }, 0)
      .fromTo(".charge-can", { scale: 0.38, rotation: -22, opacity: 0 },
        { scale: 1, rotation: 7, opacity: 1, duration: 0.68, ease: "back.out(1.35)" }, 0);
  }, { scope: root, dependencies: [reduced], revertOnUpdate: true });

  function start() {
    cancelled.current = false;
    if (reduced || phase !== "idle") return;
    setPhase("charging");
    charge.current.restart();
  }

  function reset() {
    if (!reduced) {
      burst.current.pause(0);
      charge.current.pause(0);
    }
    setPhase("idle");
  }

  function cancel() {
    if (phase === "charging" || phase === "ready") {
      cancelled.current = true;
      reset();
    }
  }

  function activate() {
    if (cancelled.current) {
      cancelled.current = false;
      return;
    }
    if (revealed) return reset();
    if (!reduced) {
      charge.current.progress(1, true).pause();
      burst.current.restart();
    }
    setPhase("revealed");
  }

  return (
    <section id="unleash" ref={root} className="unleash" aria-labelledby="unleash-heading"
      style={{ "--accent": flavor.accent }}>
      <div className="unleash-copy">
        <p className="scene-label">{flavor.name}</p>
        <h2 id="unleash-heading">Hold to <em>unleash.</em></h2>
        <a href="#choose-energy">Change flavor ↑</a>
      </div>
      <button type="button" className="charge-button" data-phase={phase}
        aria-label={revealed ? "Reset reveal" : "Unleash " + flavor.name}
        onPointerDown={e => { if (e.isPrimary && e.button === 0) start(); }}
        onPointerCancel={cancel}
        onPointerLeave={e => {
          // Touch emits pointerleave after pointerup but before click.
          if (e.buttons) cancel();
        }}
        onContextMenu={e => e.preventDefault()}
        onKeyDown={e => {
          if (e.key === "Escape") cancel();
          if (e.key === "Enter") {
            cancelled.current = false;
            if (e.repeat) e.preventDefault();
          }
          if (e.key === " " && !e.repeat) start();
        }}
        onBlur={cancel}
        onClick={activate}>
        <span className="charge-stage" aria-hidden="true">
          <span className="charge-halo" />
          <span className="charge-rays charge-sparks">
            {rays.map(angle => <i key={angle} style={{ rotate: angle + "deg" }} />)}
          </span>
          <span className="charge-dial">
            <span className="charge-rays">
              {rays.map(angle => <i key={angle} style={{ rotate: angle + "deg" }} />)}
            </span>
            <svg viewBox="0 0 300 300" fill="none" stroke="currentColor">
              <circle cx="150" cy="150" r="145" strokeDasharray="1 5" strokeWidth="7" />
              <circle cx="150" cy="150" r="133" opacity=".32" />
              <circle className="charge-arc" cx="150" cy="150" r="133" pathLength="100"
                strokeDasharray="100" strokeDashoffset="100" strokeWidth="6" transform="rotate(-90 150 150)" />
            </svg>
            <img className="charge-claw" src="/images/monster-claw-mark.webp" alt="" draggable="false" />
          </span>
          <img className="charge-art" src={"/images/" + flavor.bg} alt="" draggable="false" />
          <img className="charge-can" src={"/images/" + flavor.drink} alt="" draggable="false" />
        </span>
        <span className="charge-caption">{label}</span>
      </button>
      <span className="sr-only" role="status">{revealed ? flavor.name + " unleashed" : ""}</span>
      <a className="charge-next" href="#energy-profile">Compare the energy profile ↓</a>
    </section>
  );
}
