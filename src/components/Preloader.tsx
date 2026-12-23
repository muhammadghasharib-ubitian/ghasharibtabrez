import { useEffect, useState } from "react";

/**
 * Full-screen white preloader shown on the very first paint of a visit.
 *
 * - Rendered on the server too, so it covers the page before hydration
 *   (no flash of unstyled / half-loaded content underneath).
 * - Fades after hydration without waiting for unrelated images or fonts.
 * - Pure client-side React, no platform APIs — works identically on
 *   Netlify SSR, static preview and local dev.
 */

const MIN_VISIBLE_MS = 120;
const FADE_MS = 180;

export function Preloader() {
  const [gone, setGone] = useState(false);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fadeTimer = setTimeout(() => setFading(true), reducedMotion ? 0 : MIN_VISIBLE_MS);
    const doneTimer = setTimeout(() => setGone(true), reducedMotion ? 0 : MIN_VISIBLE_MS + FADE_MS);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  if (gone) return null;

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 2147483000,
        background: "#050816",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: fading ? 0 : 1,
        transition: `opacity ${FADE_MS}ms ease-out`,
        transform: "translate3d(0, 0, 0)",
        backfaceVisibility: "hidden",
        pointerEvents: "none",
      }}
    >
      <style>{`
        @keyframes lp-spin { to { transform: rotate(360deg); } }
        @keyframes lp-pulse { 0%,100% { opacity: .4 } 50% { opacity: .9 } }
        @media (prefers-reduced-motion: reduce) {
          .lp-ring { animation: none !important; }
        }
      `}</style>

      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "16px" }}>
        <div style={{ position: "relative", width: 40, height: 40 }}>
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "9999px",
              border: "2px solid rgba(255,255,255,0.12)",
            }}
          />
          <div
            className="lp-ring"
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "9999px",
              border: "2px solid transparent",
              borderTopColor: "rgba(255,255,255,0.9)",
              animation: "lp-spin 0.8s linear infinite",
            }}
          />
        </div>
        <span
          style={{
            fontFamily:
              'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            fontSize: 12,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            color: "rgba(255,255,255,0.65)",
            animation: "lp-pulse 1.6s ease-in-out infinite",
          }}
        >
          Loading
        </span>
      </div>
    </div>
  );
}
