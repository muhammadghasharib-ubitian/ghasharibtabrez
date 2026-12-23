import { createContext, useContext, useEffect, useState } from "react";

export type BgPalette = {
  /** solid canvas colour behind everything */
  base: string;
  /** big soft radial atmosphere layer */
  atmosphere: string;
  /** two drifting aurora blobs */
  blobA: string;
  blobB: string;
  /** bottom vignette fade colour */
  vignette: string;
  /** grid line colour (rgba) */
  grid?: string;
};

export type BgTheme = {
  id: string;
  name: string;
  group: "Signature" | "Seasons" | "Pakistan" | "Photo";
  kind: "aurora" | "photo";
  swatch: string; // CSS background for swatch preview
  palette?: BgPalette;
  image?: string;
  overlay?: string; // gradient overlay on photo for legibility
};

const grid = (c: string) => c;

export const BG_THEMES: BgTheme[] = [
  {
    id: "aurora",
    name: "Aurora",
    group: "Signature",
    kind: "aurora",
    swatch:
      "radial-gradient(circle at 30% 30%, #7c5cff, transparent 60%), radial-gradient(circle at 70% 70%, #38bdf8, transparent 60%), #0f1226",
    palette: {
      base: "#050816",
      atmosphere:
        "radial-gradient(ellipse 70% 55% at 50% 0%, rgba(59,130,246,0.16), transparent 60%), radial-gradient(ellipse 60% 50% at 10% 100%, rgba(99,102,241,0.14), transparent 65%), radial-gradient(ellipse 60% 50% at 90% 90%, rgba(139,92,246,0.10), transparent 65%)",
      blobA: "rgba(59,130,246,0.22)",
      blobB: "rgba(139,92,246,0.18)",
      vignette: "rgba(5,8,22,0.7)",
      grid: grid("rgba(255,255,255,1)"),
    },
  },
  {
    id: "midnight",
    name: "Midnight",
    group: "Signature",
    kind: "aurora",
    swatch: "radial-gradient(circle at 50% 0%, #1e3a8a, transparent 60%), #050816",
    palette: {
      base: "#030512",
      atmosphere:
        "radial-gradient(ellipse 80% 55% at 50% 0%, rgba(30,58,138,0.35), transparent 65%), radial-gradient(ellipse 60% 45% at 85% 95%, rgba(37,99,235,0.14), transparent 70%)",
      blobA: "rgba(37,99,235,0.18)",
      blobB: "rgba(15,23,42,0.5)",
      vignette: "rgba(2,4,12,0.82)",
      grid: grid("rgba(255,255,255,1)"),
    },
  },
  {
    id: "sunset",
    name: "Sunset",
    group: "Signature",
    kind: "aurora",
    swatch:
      "radial-gradient(circle at 20% 80%, #f97316, transparent 60%), radial-gradient(circle at 80% 20%, #ec4899, transparent 60%), #2a0f1f",
    palette: {
      base: "#1b0a16",
      atmosphere:
        "radial-gradient(ellipse 75% 55% at 50% 0%, rgba(236,72,153,0.20), transparent 62%), radial-gradient(ellipse 70% 55% at 15% 100%, rgba(249,115,22,0.22), transparent 66%)",
      blobA: "rgba(249,115,22,0.20)",
      blobB: "rgba(236,72,153,0.18)",
      vignette: "rgba(24,7,18,0.78)",
      grid: grid("rgba(255,255,255,0.9)"),
    },
  },
  {
    id: "mint",
    name: "Mint",
    group: "Signature",
    kind: "aurora",
    swatch:
      "radial-gradient(circle at 30% 40%, #34d399, transparent 60%), radial-gradient(circle at 70% 70%, #06b6d4, transparent 60%), #042f2e",
    palette: {
      base: "#03211f",
      atmosphere:
        "radial-gradient(ellipse 70% 55% at 50% 0%, rgba(45,212,191,0.20), transparent 62%), radial-gradient(ellipse 60% 50% at 12% 100%, rgba(6,182,212,0.18), transparent 68%)",
      blobA: "rgba(52,211,153,0.20)",
      blobB: "rgba(6,182,212,0.16)",
      vignette: "rgba(2,20,19,0.76)",
      grid: grid("rgba(255,255,255,0.9)"),
    },
  },
  {
    id: "hacker-green",
    name: "Hacker Green",
    group: "Signature",
    kind: "aurora",
    swatch:
      "radial-gradient(circle at 30% 30%, rgba(57,255,20,0.75), transparent 58%), radial-gradient(circle at 75% 70%, rgba(0,180,80,0.55), transparent 60%), #030b06",
    palette: {
      base: "#030b06",
      atmosphere:
        "radial-gradient(ellipse 72% 52% at 50% 0%, rgba(57,255,20,0.16), transparent 62%), radial-gradient(ellipse 65% 55% at 12% 100%, rgba(0,180,80,0.18), transparent 66%), radial-gradient(ellipse 58% 48% at 92% 88%, rgba(0,255,120,0.10), transparent 70%)",
      blobA: "rgba(57,255,20,0.16)",
      blobB: "rgba(0,210,90,0.15)",
      vignette: "rgba(1,7,3,0.78)",
      grid: grid("rgba(57,255,20,0.75)"),
    },
  },

  /* ── Seasons ─────────────────────────────────────────── */
  {
    id: "spring",
    name: "Spring",
    group: "Seasons",
    kind: "aurora",
    swatch:
      "radial-gradient(circle at 25% 30%, #f9a8d4, transparent 60%), radial-gradient(circle at 75% 70%, #86efac, transparent 60%), #10261c",
    palette: {
      base: "#0a1f18",
      atmosphere:
        "radial-gradient(ellipse 70% 50% at 50% 0%, rgba(249,168,212,0.22), transparent 62%), radial-gradient(ellipse 65% 50% at 12% 100%, rgba(134,239,172,0.20), transparent 66%), radial-gradient(ellipse 55% 45% at 92% 88%, rgba(253,224,71,0.12), transparent 70%)",
      blobA: "rgba(244,114,182,0.18)",
      blobB: "rgba(74,222,128,0.18)",
      vignette: "rgba(7,22,17,0.74)",
      grid: grid("rgba(255,255,255,0.85)"),
    },
  },
  {
    id: "summer",
    name: "Summer",
    group: "Seasons",
    kind: "aurora",
    swatch:
      "radial-gradient(circle at 30% 25%, #fcd34d, transparent 60%), radial-gradient(circle at 70% 75%, #22d3ee, transparent 60%), #06283d",
    palette: {
      base: "#04202f",
      atmosphere:
        "radial-gradient(ellipse 75% 55% at 50% 0%, rgba(252,211,77,0.20), transparent 60%), radial-gradient(ellipse 70% 55% at 88% 96%, rgba(34,211,238,0.22), transparent 66%), radial-gradient(ellipse 55% 45% at 8% 88%, rgba(56,189,248,0.16), transparent 70%)",
      blobA: "rgba(251,191,36,0.18)",
      blobB: "rgba(34,211,238,0.20)",
      vignette: "rgba(3,18,28,0.76)",
      grid: grid("rgba(255,255,255,0.9)"),
    },
  },
  {
    id: "autumn-glow",
    name: "Autumn",
    group: "Seasons",
    kind: "aurora",
    swatch:
      "radial-gradient(circle at 25% 30%, #f59e0b, transparent 60%), radial-gradient(circle at 75% 70%, #b45309, transparent 60%), #1e0f06",
    palette: {
      base: "#170c05",
      atmosphere:
        "radial-gradient(ellipse 72% 52% at 50% 0%, rgba(245,158,11,0.22), transparent 62%), radial-gradient(ellipse 65% 50% at 15% 100%, rgba(180,83,9,0.24), transparent 66%), radial-gradient(ellipse 55% 45% at 92% 90%, rgba(220,38,38,0.12), transparent 70%)",
      blobA: "rgba(217,119,6,0.20)",
      blobB: "rgba(154,52,18,0.20)",
      vignette: "rgba(18,9,4,0.8)",
      grid: grid("rgba(255,255,255,0.8)"),
    },
  },
  {
    id: "winter",
    name: "Winter",
    group: "Seasons",
    kind: "aurora",
    swatch:
      "radial-gradient(circle at 30% 25%, #bae6fd, transparent 60%), radial-gradient(circle at 70% 75%, #64748b, transparent 60%), #0b1220",
    palette: {
      base: "#080f1c",
      atmosphere:
        "radial-gradient(ellipse 75% 55% at 50% 0%, rgba(186,230,253,0.18), transparent 62%), radial-gradient(ellipse 65% 50% at 10% 100%, rgba(148,163,184,0.16), transparent 68%), radial-gradient(ellipse 55% 45% at 90% 90%, rgba(125,211,252,0.12), transparent 70%)",
      blobA: "rgba(186,230,253,0.16)",
      blobB: "rgba(100,116,139,0.18)",
      vignette: "rgba(6,11,20,0.78)",
      grid: grid("rgba(255,255,255,1)"),
    },
  },

  /* ── Pakistan ────────────────────────────────────────── */
  {
    id: "pakistan-day",
    name: "Pakistan Day",
    group: "Pakistan",
    kind: "aurora",
    swatch:
      "radial-gradient(circle at 25% 30%, #ffffff, transparent 45%), radial-gradient(circle at 70% 70%, #16a34a, transparent 65%), #04120c",
    palette: {
      base: "#04140d",
      atmosphere:
        "radial-gradient(ellipse 70% 52% at 50% 0%, rgba(255,255,255,0.16), transparent 58%), radial-gradient(ellipse 70% 55% at 18% 100%, rgba(22,163,74,0.28), transparent 66%), radial-gradient(ellipse 58% 48% at 90% 88%, rgba(5,150,105,0.18), transparent 70%)",
      blobA: "rgba(255,255,255,0.12)",
      blobB: "rgba(22,163,74,0.24)",
      vignette: "rgba(2,14,9,0.8)",
      grid: grid("rgba(255,255,255,1)"),
    },
  },
  {
    id: "jashn-e-azadi",
    name: "Jashn-e-Azadi",
    group: "Pakistan",
    kind: "aurora",
    swatch:
      "radial-gradient(circle at 30% 70%, #15803d, transparent 60%), radial-gradient(circle at 70% 25%, #facc15, transparent 60%), #05170e",
    palette: {
      base: "#03150c",
      atmosphere:
        "radial-gradient(ellipse 72% 52% at 50% 0%, rgba(250,204,21,0.16), transparent 60%), radial-gradient(ellipse 72% 55% at 15% 100%, rgba(21,128,61,0.30), transparent 66%), radial-gradient(ellipse 55% 45% at 88% 90%, rgba(255,255,255,0.10), transparent 70%)",
      blobA: "rgba(250,204,21,0.14)",
      blobB: "rgba(34,197,94,0.22)",
      vignette: "rgba(2,12,8,0.82)",
      grid: grid("rgba(255,255,255,0.95)"),
    },
  },
  {
    id: "ramadan",
    name: "Ramadan Nights",
    group: "Pakistan",
    kind: "aurora",
    swatch:
      "radial-gradient(circle at 30% 25%, #fcd34d, transparent 55%), radial-gradient(circle at 70% 75%, #4c1d95, transparent 60%), #0a0620",
    palette: {
      base: "#08051a",
      atmosphere:
        "radial-gradient(ellipse 65% 45% at 50% 0%, rgba(252,211,77,0.16), transparent 58%), radial-gradient(ellipse 70% 55% at 12% 100%, rgba(76,29,149,0.32), transparent 68%), radial-gradient(ellipse 58% 48% at 90% 85%, rgba(129,140,248,0.14), transparent 70%)",
      blobA: "rgba(252,211,77,0.14)",
      blobB: "rgba(109,40,217,0.22)",
      vignette: "rgba(5,3,16,0.84)",
      grid: grid("rgba(255,255,255,0.95)"),
    },
  },
  {
    id: "truck-art",
    name: "Truck Art",
    group: "Pakistan",
    kind: "aurora",
    swatch:
      "radial-gradient(circle at 25% 30%, #ec4899, transparent 55%), radial-gradient(circle at 75% 70%, #14b8a6, transparent 55%), radial-gradient(circle at 50% 100%, #f59e0b, transparent 60%), #180a1c",
    palette: {
      base: "#150a1a",
      atmosphere:
        "radial-gradient(ellipse 60% 45% at 50% 0%, rgba(236,72,153,0.22), transparent 60%), radial-gradient(ellipse 60% 50% at 10% 95%, rgba(20,184,166,0.20), transparent 66%), radial-gradient(ellipse 55% 45% at 92% 90%, rgba(245,158,11,0.18), transparent 68%)",
      blobA: "rgba(236,72,153,0.18)",
      blobB: "rgba(20,184,166,0.18)",
      vignette: "rgba(14,7,18,0.8)",
      grid: grid("rgba(255,255,255,0.9)"),
    },
  },

  /* Photo themes: add entries with group: "Photo", kind: "photo", and local /images/*.jpg URLs when ready. */
];

export const DEFAULT_PALETTE: BgPalette = BG_THEMES[0].palette!;

type Ctx = {
  theme: BgTheme;
  setThemeId: (id: string) => void;
};
const BgCtx = createContext<Ctx | null>(null);
const KEY = "bg-theme";

export function BackgroundThemeProvider({ children }: { children: React.ReactNode }) {
  const [id, setId] = useState<string>("aurora");

  useEffect(() => {
    const stored = localStorage.getItem(KEY);
    if (stored && BG_THEMES.some((t) => t.id === stored)) setId(stored);
  }, []);

  function setThemeId(next: string) {
    setId(next);
    localStorage.setItem(KEY, next);
  }

  const theme = BG_THEMES.find((t) => t.id === id) ?? BG_THEMES[0];
  return <BgCtx.Provider value={{ theme, setThemeId }}>{children}</BgCtx.Provider>;
}

export function useBgTheme() {
  const c = useContext(BgCtx);
  if (!c) throw new Error("useBgTheme outside provider");
  return c;
}
