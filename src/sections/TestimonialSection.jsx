import { useCallback, useEffect, useRef, useState } from "react";
import { cards } from "../constants";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useMediaQuery } from "react-responsive";
import { motion } from "../utils/motion";

const playPreviewVideo = (video) => {
  video.play().catch((error) => {
    if (error.name !== "AbortError") {
      console.warn("Play error:", error);
    }
  });
};

const TestimonialSection = () => {
  const sectionRef = useRef(null);
  const modalRef = useRef(null);
  const closeButtonRef = useRef(null);
  const triggerButtonRef = useRef(null);
  const vdRef = useRef([]);
  const pendingPlayIndexRef = useRef(null);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [shouldLoadPreviewVideos, setShouldLoadPreviewVideos] = useState(false);
  const canHover = useMediaQuery({ query: "(hover: hover) and (pointer: fine)" });
  const isDesktop = useMediaQuery({ query: "(min-width: 1280px)" });
  const modalTitleId = "testimonial-modal-title";
  const modalDescriptionId = "testimonial-modal-description";

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const q = gsap.utils.selector(section);
      const titleOne = q(".first-title");
      const titleTwo = q(".sec-title");
      const titleThree = q(".third-title");
      const videoCards = q(".vd-card");
      const pinBox = q(".pin-box")[0];
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (reduceMotion) {
        gsap.set(videoCards, { autoAlpha: 1, yPercent: 0, scale: 1 });
        return;
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top bottom",
          end: "bottom top",
          scrub: motion.scrub,
        },
      });

      tl.to(titleOne, {
        xPercent: isDesktop ? 5 : 3,
        opacity: 0.88,
        ease: motion.ease.scrollScrub,
      })
        .to(
          titleTwo,
          { xPercent: isDesktop ? 0 : 2, opacity: 0.92, ease: motion.ease.scrollScrub },
          "<"
        )
        .to(
          titleThree,
          { xPercent: isDesktop ? -5 : -3, opacity: 0.88, ease: motion.ease.scrollScrub },
          "<"
        );

      if (!isDesktop) {
        gsap.fromTo(videoCards, {
          yPercent: 12,
          autoAlpha: 0,
          scale: 0.96,
        }, {
          yPercent: 0,
          autoAlpha: 1,
          scale: 1,
          stagger: 0.08,
          duration: 0.7,
          ease: motion.ease.entrance,
          scrollTrigger: {
            trigger: pinBox,
            start: "top 75%",
            toggleActions: "play none none none",
          },
        });
        return;
      }

      const pinTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "center center",
          end: "+=50%",
          scrub: motion.scrub,
          pin: true,
          anticipatePin: 1,
        },
      });

      pinTl.fromTo(videoCards, {
        yPercent: 12,
        autoAlpha: 1,
        scale: 0.92,
      }, {
        yPercent: 0,
        autoAlpha: 1,
        scale: 1,
        stagger: 0.08,
        ease: motion.ease.scrollScrub,
      });
    },
    { dependencies: [isDesktop], scope: sectionRef, revertOnUpdate: true }
  );

  useEffect(() => {
    if (shouldLoadPreviewVideos) return undefined;

    const section = sectionRef.current;
    if (!section || !("IntersectionObserver" in window)) {
      setShouldLoadPreviewVideos(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;

        setShouldLoadPreviewVideos(true);
        observer.disconnect();
      },
      { rootMargin: "600px 0px" },
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, [shouldLoadPreviewVideos]);

  const handlePlay = (index) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!shouldLoadPreviewVideos) {
      pendingPlayIndexRef.current = index;
      setShouldLoadPreviewVideos(true);
      return;
    }

    const video = vdRef.current[index];
    if (video && !video.currentSrc) {
      video.load();
    }

    if (video && video.paused) {
      playPreviewVideo(video);
    }
  };

  useEffect(() => {
    if (!shouldLoadPreviewVideos || pendingPlayIndexRef.current === null) return;

    const index = pendingPlayIndexRef.current;
    pendingPlayIndexRef.current = null;

    window.requestAnimationFrame(() => {
      const video = vdRef.current[index];
      if (!video) return;

      video.load();
      playPreviewVideo(video);
    });
  }, [shouldLoadPreviewVideos]);

  const handlePause = (index) => {
    const video = vdRef.current[index];
    if (video && !video.paused) {
      video.pause();
    }
  };

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    setSelectedVideo(null);

    window.requestAnimationFrame(() => {
      triggerButtonRef.current?.focus();
    });
  }, []);

  useEffect(() => {
    if (!isModalOpen) return undefined;

    const previousOverflow = document.documentElement.style.overflowY;
    document.documentElement.style.overflowY = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeModal();
        return;
      }

      if (event.key !== "Tab") return;

      const modal = modalRef.current;
      if (!modal) return;

      const focusableElements = modal.querySelectorAll(
        'button, [href], iframe, video[controls], [tabindex]:not([tabindex="-1"])'
      );
      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (!firstElement || !lastElement) {
        event.preventDefault();
        return;
      }

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.documentElement.style.overflowY = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isModalOpen, closeModal]);

  const handleClick = (link, cardName, triggerButton) => {
    if (link) {
      triggerButtonRef.current = triggerButton;
      setSelectedVideo({ link, name: cardName });
      setIsModalOpen(true);
    }
  };

  const getYouTubeEmbedUrl = (url) => {
    if (url.includes("youtube.com/shorts/")) {
      const videoId = url.split("/shorts/")[1]?.split("?")[0];
      return `https://www.youtube.com/embed/${videoId}?autoplay=1`;
    }
    if (url.includes("youtu.be")) {
      const videoId = url.split("/").pop()?.split("?")[0];
      return `https://www.youtube.com/embed/${videoId}?autoplay=1`;
    }
    if (url.includes("watch?v=")) {
      const videoId = url.split("v=")[1]?.split("&")[0];
      return `https://www.youtube.com/embed/${videoId}?autoplay=1`;
    }
    return url;
  };

  return (
    <>
      <section
        id="testimonials"
        ref={sectionRef}
        className="testimonials-section"
        data-testid="testimonials-section"
        style={{ backgroundColor: "black" }}
      >
        <h2 className="testimonial-title-stack flex flex-col xl:flex-row items-center pointer-events-none">
          <span className="text-white first-title">What's</span>{" "}
          <span className="sec-title">Everyone</span>{" "}
          <span className="text-white third-title">Talking</span>
        </h2>

        <p className="testimonial-helper">
          {canHover
            ? "Hover to preview. Click a creator to watch the full review."
            : "Tap a creator to watch the full review."}
        </p>

        <div className="pin-box">
          {cards.map((card, index) => (
            <button
              key={index}
              type="button"
              className="vd-card"
              onMouseEnter={() => canHover && handlePlay(index)}
              onMouseLeave={() => handlePause(index)}
              onFocus={() => canHover && handlePlay(index)}
              onBlur={() => handlePause(index)}
              onClick={(event) => handleClick(card.link, card.name, event.currentTarget)}
              aria-label={`Open ${card.name.trim()}'s Monster review`}
              style={{ cursor: card.link ? "pointer" : "default" }}
            >
              <video
                ref={(el) => (vdRef.current[index] = el)}
                playsInline
                muted
                loop
                preload="metadata"
                poster={card.poster}
                className="size-full object-cover"
              >
                {shouldLoadPreviewVideos && (
                  <>
                    <source src={card.webm} type="video/webm" />
                    <source src={card.mp4} type="video/mp4" />
                  </>
                )}
              </video>
              
              {/* Profile Image + Name - Bottom Left */}
              {card.img && (
                <div className="absolute inset-x-0 bottom-0 z-10 flex items-center gap-2 bg-linear-to-t from-black via-black/75 to-transparent px-3 pb-3 pt-8">
                  {/* Circular profile image with #88BE00 border ring */}
                  <div 
                    className="size-8 shrink-0 rounded-full overflow-hidden shadow-lg"
                    style={{ border: "2px solid #88BE00" }}
                  >
                    <img 
                      src={card.img} 
                      alt={card.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  
                  {/* Name - NO background */}
                  <p className="text-white text-sm font-condensed font-bold drop-shadow-lg">
                    @{card.name.trim()}
                  </p>
                </div>
              )}

              {/* Play Overlay Indicator */}
              {card.link && (
                <div className="testimonial-play-overlay absolute inset-0 bg-black/0 transition-colors duration-200 flex items-center justify-center">
                  <div className="testimonial-play-icon transition-opacity duration-200 transform">
                    <svg 
                      className="w-12 h-12 text-white" 
                      fill="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path d="M10 8.64L15.27 12 10 15.36V8.64zM8 5v14l11-7L8 5z"/>
                    </svg>
                  </div>
                </div>
              )}
            </button>
          ))}
        </div>
      </section>

      {/* Modal */}
      {isModalOpen && selectedVideo && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby={modalTitleId}
          aria-describedby={modalDescriptionId}
          data-testid="testimonial-modal"
          onClick={closeModal}
        >
          <div 
            ref={modalRef}
            className="relative w-full max-w-5xl mx-4 bg-black rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              ref={closeButtonRef}
              onClick={closeModal}
              type="button"
              aria-label="Close review video"
              data-testid="testimonial-modal-close"
              className="absolute top-4 right-4 z-10 size-11 bg-black/80 hover:bg-black/80 rounded-full flex items-center justify-center transition-colors duration-300 text-white"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Video title with circular profile image + #88BE00 border */}
            <div className="p-4 pr-16 flex items-center gap-3">
              {cards.find(c => c.name === selectedVideo.name)?.img && (
                <div 
                  className="w-10 h-10 rounded-full overflow-hidden"
                  style={{ border: "2px solid #88BE00" }}
                >
                  <img 
                    src={cards.find(c => c.name === selectedVideo.name)?.img} 
                    alt={selectedVideo.name.trim()}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <h3 id={modalTitleId} className="text-white font-condensed text-xl drop-shadow-lg">
                @{selectedVideo.name.trim()}'s Review
              </h3>
              <p id={modalDescriptionId} className="sr-only">
                Embedded Monster Energy review video from {selectedVideo.name.trim()}.
              </p>
            </div>

            {/* Video container */}
            <div className="relative w-full" style={{ paddingBottom: "56.25%" }}>
              {selectedVideo.link.includes("youtube") ? (
                <iframe
                  className="absolute top-0 left-0 w-full h-full"
                  src={getYouTubeEmbedUrl(selectedVideo.link)}
                  title="YouTube video player"
                  loading="lazy"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              ) : (
                <video
                  className="absolute top-0 left-0 w-full h-full object-contain"
                  controls
                  autoPlay
                  preload="metadata"
                  poster={cards.find(c => c.name === selectedVideo.name)?.poster}
                >
                  <source src={cards.find(c => c.name === selectedVideo.name)?.webm} type="video/webm" />
                  <source src={cards.find(c => c.name === selectedVideo.name)?.mp4} type="video/mp4" />
                </video>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default TestimonialSection;
