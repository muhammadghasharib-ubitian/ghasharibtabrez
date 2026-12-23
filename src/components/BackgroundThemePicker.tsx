import { useEffect, useRef, useState } from "react";
import { Check, Palette } from "lucide-react";
import { BG_THEMES, useBgTheme, type BgTheme } from "./BackgroundThemeProvider";

const GROUPS: BgTheme["group"][] = ["Signature", "Seasons", "Pakistan", "Photo"];

export function BackgroundThemePicker({ className = "" }: { className?: string }) {
  const { theme, setThemeId } = useBgTheme();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className={`relative ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        aria-label="Choose background theme"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((o) => !o)}
        className="flex h-10 w-10 items-center justify-center rounded-full glass shadow-card transition-[transform,box-shadow,background-color] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-card-hover enabled:active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <Palette className="h-4 w-4 text-foreground/75" aria-hidden="true" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} aria-hidden="true" />
          <div
            role="dialog"
            aria-label="Background themes"
            className="absolute end-0 top-12 z-50 max-h-[70dvh] w-64 overflow-y-auto overscroll-contain rounded-[24px] glass shadow-card-hover p-3 animate-fade-in"
          >
            {GROUPS.map((group) => {
              const items = BG_THEMES.filter((t) => t.group === group);
              if (items.length === 0) return null;
              return (
                <div key={group} className="mb-3 last:mb-0">
                  <p className="px-1 pb-2 text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-muted-foreground">
                    {group}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {items.map((t) => {
                      const active = t.id === theme.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setThemeId(t.id)}
                          className={`group relative h-16 overflow-hidden rounded-[12px] border transition-[transform,border-color,box-shadow] duration-200 ease-out enabled:active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                            active
                              ? "border-foreground/60 ring-2 ring-foreground/30"
                              : "border-border hover:-translate-y-0.5 hover:border-foreground/30"
                          }`}
                          style={{
                            background: t.swatch,
                            backgroundSize: "cover",
                            backgroundPosition: "center",
                          }}
                        >
                          <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-2 py-1 text-start text-[0.6875rem] font-medium text-white">
                            {t.name}
                          </span>
                          <span
                            aria-hidden="true"
                            className={`absolute end-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-white text-[10px] font-bold text-black transition-[transform,opacity] duration-200 ease-out ${
                              active ? "scale-100 opacity-100" : "scale-50 opacity-0"
                            }`}
                          >
                            <Check className="h-2.5 w-2.5" strokeWidth={3} />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
