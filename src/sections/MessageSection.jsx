import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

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

export default function MessageSection() {
  const root = useRef(null);

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const trigger = root.current;
      gsap.fromTo(".wave-field", { scaleY: 0.3 }, {
        scaleY: 1.15, ease: "none",
        scrollTrigger: { trigger, start: "top bottom", end: "center center", scrub: 0.35 },
      });

      // Stagger the strands, keeping the heading and link in place.
      const pulse = gsap.timeline({
        scrollTrigger: { trigger, start: "top 88%", toggleActions: "restart pause restart pause" },
      });
      pulse.from(".wave-field path", {
        y: i => 80 * Math.sin(i / 9), scaleY: 0.55, svgOrigin: "800 300",
        duration: 0.85, stagger: 0.018, repeat: 3, yoyo: true, ease: "sine.inOut",
      }).to(".wave-field path", { y: 0, scaleY: 1, duration: 0.4 }, ">")
        .from("h2 em", { yPercent: 24, opacity: 0.4, duration: 0.6 }, 0.14);
    });
    return () => media.revert();
  }, { scope: root });

  return (
    <section ref={root} id="about" className="manifesto">
      <svg className="wave-field" viewBox="0 0 1600 600" preserveAspectRatio="none" aria-hidden="true">
        {waves.map(d => <path key={d} d={d} />)}
      </svg>
      <div className="msg-wrapper">
        <p>It starts with a sip.</p>
        <h2>You feel it <em>building.</em></h2>
        <a href="#flavors" className="message-next-link">Explore the lineup ↓</a>
      </div>
    </section>
  );
}
