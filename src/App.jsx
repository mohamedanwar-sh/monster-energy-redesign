import gsap from "gsap";
import { ScrollTrigger } from "gsap/all";
import { lazy, memo, Suspense, useEffect, useLayoutEffect, useState } from "react";

import NavBar from "./components/NavBar";
import Preloader from "./components/Preloader";
import { introShots, useIntroReel } from "./constants";

import HeroSection from "./sections/HeroSection";

// Start the download immediately, but give the intro a paint before mounting
// the offscreen sliders, SVG paths and their ScrollTriggers.
const DeferredSections = memo(lazy(async () => {
  const sections = import("./sections/DeferredSections");
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  return sections;
}));

gsap.registerPlugin(ScrollTrigger);

// ============================
// Critical Assets
// ============================
const criticalAssets = [
  "/images/monster-energy-logo.webp",
  "/images/monster-claw-mark.webp",
];

// ============================
// Helpers
// ============================
const wait = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

const withTimeout = (promise, ms) =>
  Promise.race([promise, wait(ms)]);

const waitForImage = (src) =>
  new Promise((resolve) => {
    const img = new Image();

    const finish = () => {
      if (img.decode) {
        img.decode().catch(() => {}).finally(resolve);
      } else {
        resolve();
      }
    };

    img.onload = finish;
    img.onerror = resolve;
    img.src = src;
  });

const preloadCriticalAssets = () =>
  Promise.all([
    ...criticalAssets,
    ...(window.matchMedia("(prefers-reduced-motion: reduce)").matches ? [] : introShots),
  ].map(src => withTimeout(waitForImage(src), 3500)));

const resetWindowScroll = () => window.scrollTo({ top: 0, left: 0, behavior: "instant" });

// ============================
// App
// ============================
const App = () => {
  const [assetsReady, setAssetsReady] = useState(false);
  const [bufferHero, setBufferHero] = useState(!useIntroReel);
  const [entering, setEntering] = useState(false);
  const [showPreloader, setShowPreloader] = useState(true);

  useLayoutEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    resetWindowScroll();
  }, []);

  // Preload assets
  useEffect(() => {
    let mounted = true;

    preloadCriticalAssets().then(() => {
      if (mounted) setAssetsReady(true);
    });

    return () => {
      mounted = false;
    };
  }, []);

  useLayoutEffect(() => {
    if (!showPreloader) document.getElementById("intro")?.remove();
  }, [showPreloader]);

  // Lock scroll while preloader is active
  useEffect(() => {
    document.documentElement.classList.toggle(
      "preloader-active",
      showPreloader
    );

    return () => {
      document.documentElement.classList.remove("preloader-active");
    };
  }, [showPreloader]);

  useEffect(() => {
    if (showPreloader) return undefined;

    const frame = window.requestAnimationFrame(() => {
      resetWindowScroll();
      ScrollTrigger.refresh();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [showPreloader]);

  return (
    <>
      {showPreloader && (
        <Preloader
          isReady={assetsReady}
          onReelReady={setBufferHero}
          onExitStart={() => {
            resetWindowScroll();
            setEntering(true);
          }}
          onComplete={() => setShowPreloader(false)}
        />
      )}

      <main
        data-testid="app-shell"
        className="app-shell"
        inert={showPreloader}
        aria-hidden={showPreloader}
      >
        <NavBar />

        <HeroSection bufferHero={bufferHero} introComplete={entering || !showPreloader} />

        <Suspense fallback={null}>
          <DeferredSections />
        </Suspense>
      </main>
    </>
  );
};

export default App;
