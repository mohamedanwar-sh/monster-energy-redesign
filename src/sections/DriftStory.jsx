import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/all";
import { useRef, useState } from "react";
import { useMediaQuery } from "react-responsive";

const shots = [
  { name: "Drift", start: 0.4, end: 2.4, preview: 2.04, alt: "A car drifts past Zaza" },
  { name: "Sip", start: 2.44, end: 4.28, preview: 3.08, alt: "Zaza takes a sip of Monster" },
  { name: "Chase", start: 4.32, end: 13.28, preview: 6.24, alt: "A truck follows the motorcycle around the track" },
];

export default function DriftStory() {
  const section = useRef(null);
  const player = useRef(null);
  const timeline = useRef(null);
  const [active, setActive] = useState(0);
  const [failed, setFailed] = useState(false);
  const reduced = useMediaQuery({ query: "(prefers-reduced-motion: reduce)" });
  const stills = reduced || failed;

  useGSAP(() => {
    if (stills) return;
    const video = player.current;
    let target = shots[0].start;
    // Coalesce rapid scroll events while the previous frame decodes.
    const seek = () => {
      if (video.readyState && !video.seeking && Math.abs(video.currentTime - target) > 0.02) {
        video.currentTime = target;
      }
    };
    const update = ({ progress }) => {
      const position = progress * shots.length;
      const index = Math.min(Math.floor(position), shots.length - 1);
      const { start, end } = shots[index];
      target = start + (end - start) * (position - index);
      setActive(index);
      seek();
    };
    video.addEventListener("loadedmetadata", seek);
    video.addEventListener("seeked", seek);
    timeline.current = ScrollTrigger.create({
      trigger: section.current,
      pin: true,
      start: "top top",
      end: () => "+=" + window.innerHeight * 2,
      onUpdate: update,
      onRefresh: update,
    });
    update(timeline.current);
    return () => {
      video.removeEventListener("loadedmetadata", seek);
      video.removeEventListener("seeked", seek);
      timeline.current = null;
    };
  }, { scope: section, dependencies: [stills], revertOnUpdate: true });

  function select(index) {
    const trigger = timeline.current;
    if (!trigger) return setActive(index);
    const { start, end, preview } = shots[index];
    const fraction = (index + (preview - start) / (end - start)) / shots.length;
    window.scrollTo({ top: trigger.start + (trigger.end - trigger.start) * fraction, behavior: "instant" });
  }

  return (
    <section id="behind-the-drift" ref={section} aria-labelledby="drift-title"
      className="flex min-h-svh flex-col justify-center gap-[3svh] bg-black pt-16 pb-5">
      <div className="flex items-end justify-between px-[5vw]">
        <h2 id="drift-title" className="text-[clamp(2rem,6vw,5rem)] leading-none font-black uppercase">
          Behind the <span className="text-monster-green-alt">Drift</span>
        </h2>
        <span aria-hidden="true" className="font-mono text-sm text-monster-gray">0{active + 1} / 03</span>
      </div>
      {stills ? (
        <img className="drift-frame" src={"/videos/posters/drift-" + active + ".jpg"} alt={shots[active].alt} />
      ) : (
        <video ref={player} muted playsInline preload="metadata" className="drift-frame"
          src="/videos/drift-snap.mp4" poster="/videos/posters/drift-0.jpg"
          aria-label={shots[active].alt} onError={() => setFailed(true)} />
      )}
      <div role="group" aria-label="Choose a shot" className="grid grid-cols-3 gap-[3vw] px-[5vw]">
        {shots.map(({ name }, index) => (
          <button key={name} type="button" onClick={() => select(index)} aria-pressed={index === active}
            className="min-h-12 border-t-2 border-white/30 pt-2 text-left text-xl font-black uppercase text-monster-gray hover:border-white hover:text-white active:opacity-75 aria-pressed:border-monster-green-alt aria-pressed:text-monster-green-alt md:text-3xl">
            <span aria-hidden="true">0{index + 1} / </span>{name}
          </button>
        ))}
      </div>
      <div className="flex items-center justify-between px-[5vw] text-sm font-bold uppercase tracking-widest">
        <span>{stills ? "Choose a shot" : "Scroll to scrub"}</span>
        <a href="#about" className="inline-flex min-h-11 items-center hover:text-monster-green-alt">Skip to story ↓</a>
      </div>
    </section>
  );
}
