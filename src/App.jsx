import gsap from "gsap";
import { ScrollTrigger } from "gsap/all";
import { lazy, Suspense, useEffect, useLayoutEffect, useState } from "react";

import NavBar from "./components/NavBar";
import Preloader from "./components/Preloader";
import { introShots } from "./constants";

import HeroSection from "./sections/HeroSection";

const DeferredSections = lazy(() => import("./sections/DeferredSections"));

gsap.registerPlugin(ScrollTrigger);

// ============================
// Critical Assets
// ============================
const criticalAssets = [
  "/images/monster-energy-logo.webp",
  "/images/monster-claw-mark.webp",
  "/images/texture.webp",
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

const resetWindowScroll = () => {
  const root = document.documentElement;
  const previousScrollBehavior = root.style.scrollBehavior;

  root.style.scrollBehavior = "auto";
  window.scrollTo({ top: 0, left: 0, behavior: "auto" });

  window.requestAnimationFrame(() => {
    root.style.scrollBehavior = previousScrollBehavior;
  });
};

// ============================
// App
// ============================
const App = () => {
  const [assetsReady, setAssetsReady] = useState(false);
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

    let nestedFrame;
    const frame = window.requestAnimationFrame(() => {
      resetWindowScroll();
      ScrollTrigger.refresh();

      nestedFrame = window.requestAnimationFrame(() => {
        ScrollTrigger.refresh();
        if (window.location.hash === "#world") {
          document.getElementById("world")?.scrollIntoView({ behavior: "instant" });
        }
      });
    });

    return () => {
      window.cancelAnimationFrame(frame);
      if (nestedFrame) window.cancelAnimationFrame(nestedFrame);
    };
  }, [showPreloader]);

  return (
    <>
      <main
        data-testid="app-shell"
        className="app-shell"
        inert={showPreloader}
        aria-hidden={showPreloader}
      >
        <NavBar />

        <HeroSection introComplete={entering || !showPreloader} />

        <Suspense fallback={null}>
          <DeferredSections />
        </Suspense>
      </main>

      {showPreloader && (
        <Preloader
          isReady={assetsReady}
          onExitStart={() => {
            resetWindowScroll();
            setEntering(true);
          }}
          onComplete={() => setShowPreloader(false)}
        />
      )}
    </>
  );
};

export default App;
