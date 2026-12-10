"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Horizontal scroll-snap track with previous / next buttons.
 * The cards are rendered on the server and passed in as children; this only
 * adds the buttons. Swiping and keyboard scrolling work without it too.
 */
export default function ReviewsCarousel({ label, children }) {
  const track = useRef(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const update = () =>
      setEdges({
        start: el.scrollLeft <= 4,
        end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
      });
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const go = (dir) => {
    const el = track.current;
    const card = el?.firstElementChild;
    if (!el || !card) return;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    el.scrollBy({ left: dir * (card.getBoundingClientRect().width + gap), behavior: "smooth" });
  };

  const scrollable = !(edges.start && edges.end);

  return (
    <div className="reviews">
      {scrollable && (
        <div className="reviews__nav">
          <button type="button" className="reviews__btn" aria-label="Previous review" onClick={() => go(-1)} disabled={edges.start}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>
          <button type="button" className="reviews__btn" aria-label="Next review" onClick={() => go(1)} disabled={edges.end}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>
        </div>
      )}
      <ul className="reviews__track" ref={track} role="list" aria-label={label} tabIndex={scrollable ? 0 : undefined}>
        {children}
      </ul>
    </div>
  );
}
