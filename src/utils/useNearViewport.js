import { useEffect, useState } from "react";

// Once reached, keep assets attached for reverse scroll and keyboard navigation.
export function useNearViewport(ref, rootMargin) {
  const [ready, setReady] = useState(() => !("IntersectionObserver" in window));

  useEffect(() => {
    if (ready) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setReady(true);
    }, { rootMargin });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ready, ref, rootMargin]);

  return ready;
}
