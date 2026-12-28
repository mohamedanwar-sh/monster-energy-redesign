import "./energy-scenes.css";
import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { motion } from "../utils/motion";

function Lid() {
  return (
    <span className="lid">
      <span className="lid-face">
        <span className="lid-mouth"><span /></span>
        <span className="lid-groove" />
        <span className="lid-ring">
          <svg viewBox="0 0 120 200" fill="none">
            <defs>
              <linearGradient id="tab-reflection" x2="0.9" y2="0.4">
                <stop stopColor="#000" stopOpacity=".65"/>
                <stop offset=".2" stopColor="white" stopOpacity=".5"/>
                <stop offset=".43" stopColor="white" stopOpacity="0"/>
                <stop offset=".78" stopColor="#000" stopOpacity=".24"/>
                <stop offset="1" stopColor="white" stopOpacity=".44"/>
              </linearGradient>
              <path id="pull-ring" fillRule="evenodd" d="M26 6Q60 -2 94 6Q111 10 110 30L116 140C120 215 0 215 4 140L10 30Q9 10 26 6Z M32 115C17 125 19 173 60 173C101 173 103 125 88 115Q60 102 32 115Z M35 26Q60 18 85 26L84 42Q60 36 36 42Z"/>
            </defs>
            <use href="#pull-ring" stroke="#000a" strokeWidth="6" transform="translate(0,3)" />
            <use href="#pull-ring" fill="currentColor" stroke="currentColor" strokeWidth="2" />
            <use href="#pull-ring" fill="url(#tab-reflection)" stroke="#fff9" strokeWidth="1.6" />
            <path d="M25 59V72C25 110 95 110 95 72V59" stroke="#0009" strokeWidth="4" />
            <path d="M25 62V75C25 113 95 113 95 75V62" stroke="#fff8" strokeWidth="2" />
          </svg>
        </span>
        <span className="lid-rivet" />
      </span>
    </span>
  );
}

export default function PullTab({ flavor, reduced }) {
  const root = useRef(null);
  const pull = useRef(null);
  const reveal = useRef(null);
  const drag = useRef(null);
  const moved = useRef(false);
  const [opened, setOpened] = useState(false);

  useGSAP(() => {
    if (reduced) return;
    pull.current = gsap.timeline({ paused: true, defaults: { ease: "none", duration: 0.36 } })
      .to(".lid-ring", { rotationX: 79, yPercent: -4 }, 0)
      .to(".lid-mouth span", { scaleY: 0.05 }, 0)
      .to(".lid", { rotation: -6, scale: 1.06 }, 0);
    reveal.current = gsap.timeline({ paused: true, defaults: { ease: motion.ease.entrance } })
      .to(".lid", { opacity: 0, scale: 0.23, rotation: -30, duration: 0.5 }, 0)
      .fromTo(".soda-wave", { scale: 0.1, opacity: 0.95 },
        { scale: 1.5, opacity: 0, duration: 0.6, ease: "power2.out" }, 0)
      .fromTo(".soda-drop", { x: 0, y: 0, opacity: 1, scale: 0.6 }, {
        x: i => Math.cos(i * 2.4) * (130 + (i % 7) * 33),
        y: i => Math.sin(i * 2.4) * (130 + (i % 7) * 33),
        scale: 1.5, opacity: 0, duration: 0.84, ease: "power2.out",
      }, 0)
      .fromTo(".can-art", { scale: 0.1, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.66 }, 0.04)
      .fromTo(".opened-can", { scale: 0.14, rotation: -28, opacity: 0 },
        { scale: 1, rotation: 7, opacity: 1, duration: 0.76, ease: "back.out(1.3)" }, 0.08);
  }, { scope: root, dependencies: [reduced], revertOnUpdate: true });

  function open() {
    setOpened(true);
    if (reduced) return;
    pull.current.eventCallback("onComplete", () => reveal.current.restart());
    if (pull.current.progress() === 1) reveal.current.restart();
    else pull.current.play();
  }

  function toggle() {
    drag.current = null;
    if (!opened) return open();
    if (!reduced) {
      reveal.current.pause(0);
      pull.current.eventCallback("onComplete", null).pause(0);
    }
    setOpened(false);
  }

  function start(event) {
    if (!event.isPrimary || event.button !== 0) return;
    moved.current = false;
    if (opened || reduced) return;
    pull.current.pause();
    const button = event.currentTarget;
    button.setPointerCapture(event.pointerId);
    drag.current = { id: event.pointerId, y: event.clientY, travel: button.offsetWidth * 0.24 };
  }

  function move(event) {
    const gesture = drag.current;
    if (gesture?.id !== event.pointerId) return;
    const distance = gesture.y - event.clientY;
    if (Math.abs(distance) > 5) moved.current = true;
    pull.current.pause().progress(gsap.utils.clamp(0, 1, distance / gesture.travel));
  }

  function cancel() {
    if (!drag.current) return;
    drag.current = null;
    moved.current = true;
    pull.current.reverse();
  }

  function release(event) {
    if (drag.current?.id !== event.pointerId) return;
    if (pull.current.progress() >= 0.7) {
      drag.current = null;
      moved.current = true;
      open();
    } else if (moved.current) cancel();
    else drag.current = null;
  }

  return (
    <section id="pull-tab" ref={root} className="pull-scene" aria-labelledby="pull-title"
      style={{ "--accent": flavor.accent }}>
      <div className="pull-copy">
        <p className="scene-label">{flavor.name}</p>
        <h2 id="pull-title">Pull <em>the tab.</em></h2>
        <a href="#choose-energy">Change flavor ↑</a>
      </div>
      <div className="pull-stage">
        <div className="pull-artwork" aria-hidden="true">
          <Lid />
          {!reduced && <span className="soda-wave" />}
          {!reduced && Array.from({ length: 38 }, (_, i) => (
            <i key={i} className="soda-drop" style={{ width: 4 + i % 11 }} />
          ))}
          <img loading="lazy" decoding="async" className="can-art" src={"/images/" + flavor.bg} alt="" />
          <img loading="lazy" decoding="async" className="opened-can" src={"/images/" + flavor.drink} alt="" />
        </div>
        <button type="button" className="tab-handle" aria-label={opened ? "Reset can" : "Open " + flavor.name}
          aria-describedby="tab-hint" data-open={opened} onClick={e => { if (!e.detail || !moved.current) toggle(); }}
          onPointerDown={start} onPointerMove={move} onPointerUp={release}
          onPointerCancel={cancel} onLostPointerCapture={cancel} onBlur={cancel}
          onKeyDown={e => { if (e.key === "Escape") cancel(); }}
          onContextMenu={e => e.preventDefault()} />
        <button type="button" id="tab-hint" onClick={toggle}>
          {opened ? "Reset can" : reduced ? "Tap to open" : "↑ Pull up or tap to open"}
        </button>
      </div>
      <span className="sr-only" role="status">{opened ? flavor.name + " opened" : ""}</span>
      <a className="pull-next" href="#testimonials">Watch reviews ↓</a>
    </section>
  );
}
