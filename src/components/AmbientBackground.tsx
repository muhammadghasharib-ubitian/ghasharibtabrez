import { useEffect, useRef, useState } from "react";
import { DEFAULT_PALETTE, useBgTheme, type BgTheme } from "./BackgroundThemeProvider";

const CROSSFADE_MS = 650;

function ThemeLayer({
  theme,
  isMobile,
  staticMotion,
  opacity,
  pauseDrift,
}: {
  theme: BgTheme;
  isMobile: boolean;
  staticMotion: boolean;
  opacity: number;
  pauseDrift: boolean;
}) {
  const p = theme.palette ?? DEFAULT_PALETTE;
  const isPhoto = theme.kind === "photo" && !!theme.image;

  return (
    <div
      className="absolute inset-0"
      style={{
        background: p.base,
        opacity,
        transition: `opacity ${CROSSFADE_MS}ms cubic-bezier(0.4, 0, 0.2, 1)`,
      }}
    >
      {isPhoto ? (
        <>
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `url('${theme.image}')`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              filter: isMobile ? undefined : "blur(2px)",
              transform: "scale(1.06)",
            }}
          />
          <div className="absolute inset-0" style={{ background: theme.overlay }} />
        </>
      ) : (
        <>
          {/* Base radial atmosphere */}
          <div className="absolute inset-0" style={{ background: p.atmosphere }} />

          {/* Soft aurora blobs — very slow, barely perceptible */}
          <div
            className="ambient-drift absolute -top-[20%] left-1/2 h-[70vmax] w-[70vmax] -translate-x-1/2 rounded-full"
            style={{
              background: `radial-gradient(closest-side, ${p.blobA}, transparent 70%)`,
              animation: staticMotion ? undefined : "amb-drift-a 28s ease-in-out infinite",
              animationPlayState: staticMotion ? undefined : pauseDrift ? "paused" : "running",
            }}
          />
          <div
            className="ambient-drift absolute bottom-[-25%] right-[-15%] h-[55vmax] w-[55vmax] rounded-full"
            style={{
              background: `radial-gradient(closest-side, ${p.blobB}, transparent 70%)`,
              animation: staticMotion ? undefined : "amb-drift-b 34s ease-in-out infinite",
              animationPlayState: staticMotion ? undefined : pauseDrift ? "paused" : "running",
            }}
          />

          {/* Fine grid texture */}
          <div
            className="ambient-grid absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage: `linear-gradient(${p.grid ?? "rgba(255,255,255,1)"} 1px, transparent 1px), linear-gradient(90deg, ${p.grid ?? "rgba(255,255,255,1)"} 1px, transparent 1px)`,
              backgroundSize: "44px 44px",
              maskImage:
                "radial-gradient(ellipse 70% 60% at 50% 40%, black 20%, transparent 90%)",
            }}
          />
        </>
      )}

      {/* Bottom vignette */}
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(180deg, transparent 40%, ${p.vignette} 100%)`,
        }}
      />
    </div>
  );
}

/**
 * Premium ambient background.
 * Theme-driven canvas + soft aurora blobs + fine grid + subtle noise.
 * Theme switches crossfade smoothly between two stacked layers.
 */
export function AmbientBackground() {
  const { theme } = useBgTheme();
  const [reduceMotion, setReduceMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  // Freeze the ambient drift while an FAQ glide is running, so the accordion
  // animation gets the compositor to itself and never competes for frames.
  const [pauseDrift, setPauseDrift] = useState(false);
  const pauseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (isMobile || isTouchDevice || reduceMotion) return;

    const pauseBriefly = (ms: number) => {
      setPauseDrift(true);
      if (pauseTimer.current) clearTimeout(pauseTimer.current);
      pauseTimer.current = setTimeout(() => setPauseDrift(false), ms);
    };

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest?.(".faq-trigger")) {
        pauseBriefly(420);
      }
    };
    const onScroll = () => {
      pauseBriefly(180);
    };
    document.addEventListener("click", onClick, true);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("scroll", onScroll);
      if (pauseTimer.current) clearTimeout(pauseTimer.current);
    };
  }, [isMobile, isTouchDevice, reduceMotion]);

  // Crossfade state: outgoing theme fades out while the incoming fades in.
  const [current, setCurrent] = useState<BgTheme>(theme);
  const [outgoing, setOutgoing] = useState<BgTheme | null>(null);
  const [entered, setEntered] = useState(true);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const currentTheme = useRef(theme);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mm = window.matchMedia("(max-width: 767px)");
    const touchMq = window.matchMedia("(hover: none) and (pointer: coarse)");
    const sync = () => {
      setReduceMotion(mq.matches);
      setIsMobile(mm.matches);
      setIsTouchDevice(touchMq.matches);
    };
    sync();
    mq.addEventListener("change", sync);
    mm.addEventListener("change", sync);
    touchMq.addEventListener("change", sync);
    return () => {
      mq.removeEventListener("change", sync);
      mm.removeEventListener("change", sync);
      touchMq.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (theme.id === currentTheme.current.id) return;
    setOutgoing(currentTheme.current);
    currentTheme.current = theme;
    setCurrent(theme);
    setEntered(false);
    let enterFrame: number | undefined;
    const raf = requestAnimationFrame(() => {
      enterFrame = requestAnimationFrame(() => setEntered(true));
    });
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setOutgoing(null), CROSSFADE_MS + 60);
    return () => {
      cancelAnimationFrame(raf);
      if (enterFrame !== undefined) cancelAnimationFrame(enterFrame);
    };
  }, [theme]);

  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  const staticMotion = reduceMotion || isMobile || isTouchDevice;

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{
        background: (current.palette ?? DEFAULT_PALETTE).base,
        contain: "strict",
        transform: "translate3d(0, 0, 0)",
        backfaceVisibility: "hidden",
      }}
    >
      {outgoing && (
        <ThemeLayer
          key={outgoing.id}
          theme={outgoing}
          isMobile={isMobile}
          staticMotion={staticMotion}
          opacity={entered ? 0 : 1}
          pauseDrift={pauseDrift}
        />
      )}
      <ThemeLayer
        key={current.id}
        theme={current}
        isMobile={isMobile}
        staticMotion={staticMotion}
        opacity={entered ? 1 : 0}
        pauseDrift={pauseDrift}
      />

      {/* Lightweight static grain without blend-mode backdrop readback */}
      {!staticMotion && <div className="absolute inset-0 noise opacity-[0.03]" />}

      <style>{`
        @keyframes amb-drift-a {
          0%, 100% { transform: translate3d(-50%, 0, 0) scale(1); }
          50% { transform: translate3d(-50%, -2%, 0) scale(1.04); }
        }
        @keyframes amb-drift-b {
          0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
          50% { transform: translate3d(-2%, -1.5%, 0) scale(1.05); }
        }
      `}</style>
    </div>
  );
}
