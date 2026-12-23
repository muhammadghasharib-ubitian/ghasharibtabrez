import { createContext, useContext, useEffect, useState } from "react";

type Mode = "light" | "dark" | "system";
type Resolved = "light" | "dark";

interface Ctx {
  mode: Mode;
  resolved: Resolved;
  setMode: (m: Mode) => void;
}

const ThemeCtx = createContext<Ctx | null>(null);
const KEY = "theme";

function resolveSystem(): Resolved {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function apply(resolved: Resolved, suppressTransitions = false) {
  if (typeof document === "undefined") return;
  let style: HTMLStyleElement | null = null;
  if (suppressTransitions) {
    style = document.createElement("style");
    style.appendChild(
      document.createTextNode("*,*::before,*::after{transition:none !important}"),
    );
    document.head.appendChild(style);
  }
  document.documentElement.classList.toggle("dark", resolved === "dark");
  document.documentElement.style.colorScheme = resolved;
  if (style) {
    void document.body?.offsetHeight;
    const node = style;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => node.remove());
    });
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<Mode>("system");
  const [resolved, setResolved] = useState<Resolved>("light");

  useEffect(() => {
    const stored = (localStorage.getItem(KEY) as Mode | null) ?? "system";
    setModeState(stored);
    const r = stored === "system" ? resolveSystem() : stored;
    setResolved(r);
    apply(r);

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
        if ((localStorage.getItem(KEY) as Mode | null) === "system") {
          const r = mq.matches ? "dark" : "light";
          setResolved(r);
          apply(r, true);
        }
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  function setMode(m: Mode) {
    localStorage.setItem(KEY, m);
    setModeState(m);
    const r = m === "system" ? resolveSystem() : m;
    setResolved(r);
    apply(r, true);
  }

  return <ThemeCtx.Provider value={{ mode, resolved, setMode }}>{children}</ThemeCtx.Provider>;
}

export function useTheme() {
  const c = useContext(ThemeCtx);
  if (!c) throw new Error("useTheme outside ThemeProvider");
  return c;
}

export const THEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem('theme')||'system';var d=s==='dark'||(s==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);document.documentElement.style.colorScheme=d?'dark':'light';}catch(e){}})();`;
