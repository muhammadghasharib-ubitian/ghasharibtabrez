import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { mode, setMode } = useTheme();
  const next = mode === "light" ? "dark" : mode === "dark" ? "system" : "light";
  const Icon = mode === "light" ? Sun : mode === "dark" ? Moon : Monitor;
  return (
    <button
      type="button"
      aria-label={`Theme: ${mode}. Click to switch to ${next}.`}
      onClick={() => setMode(next)}
      className={`flex h-10 w-10 items-center justify-center rounded-full glass shadow-card transition-[transform,box-shadow,background-color] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-card-hover enabled:active:scale-[0.96] ${className}`}
    >
      <Icon className="h-4 w-4 text-foreground/70" />
    </button>
  );
}
