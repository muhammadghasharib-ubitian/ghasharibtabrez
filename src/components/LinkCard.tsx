import { ArrowUpRight, Check, Copy } from "lucide-react";

interface LinkCardProps {
  icon: React.ComponentType<{
    className?: string;
    strokeWidth?: number;
    "aria-hidden"?: boolean | "true";
  }>;
  label: string;
  sub?: string | null;
  href: string;
  delay?: number;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  copyMode?: boolean;
  copied?: boolean;
}

const iconSwapLayer =
  "[grid-area:1/1] inline-flex transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:scale-100";
const iconShown = "scale-100 opacity-100";
const iconHidden = "scale-50 opacity-0";

export function LinkCard({
  icon: Icon,
  label,
  sub,
  href,
  delay = 0,
  onClick,
  copyMode,
  copied,
}: LinkCardProps) {
  const fullTitle = sub ? `${label} - ${sub}` : label;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
      title={fullTitle}
      style={{ animationDelay: `${delay}ms` }}
      className="bio-link group relative flex select-none items-center gap-3.5 sm:gap-4 rounded-[20px] sm:rounded-[22px] border border-white/[0.08] bg-white/[0.05] ps-3 pe-4 sm:ps-3.5 sm:pe-4.5 py-3 min-h-[clamp(68px,17vw,76px)] active:bg-white/[0.09] animate-fade-up touch-manipulation"
    >
      <span className="relative flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-white/90">
        <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
      </span>

      <span className="flex flex-1 flex-col text-start min-w-0">
        <span className="truncate text-[0.90625rem] sm:text-[0.9375rem] font-semibold tracking-tight text-white leading-[1.3]">
          {label}
        </span>
        {(copied || sub) && (
          <span className="truncate text-[0.75rem] sm:text-[0.78125rem] text-white/65 leading-[1.35] mt-0.5 font-medium">
            {copied ? "Copied to clipboard" : sub}
          </span>
        )}
      </span>

      {copyMode ? (
        <span className="grid place-items-center shrink-0" aria-hidden="true">
          <span className={`${iconSwapLayer} ${copied ? iconShown : iconHidden}`}>
            <Check className="h-4 w-4 text-white" strokeWidth={2.25} />
          </span>
          <span className={`${iconSwapLayer} ${copied ? iconHidden : iconShown}`}>
            <Copy
              className="h-4 w-4 text-white/50 transition-colors duration-200 group-hover:text-white"
              strokeWidth={1.9}
            />
          </span>
        </span>
      ) : (
        <ArrowUpRight
          aria-hidden="true"
          className="h-4 w-4 shrink-0 text-white/50 transition-[transform,color] duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
          strokeWidth={1.9}
        />
      )}
    </a>
  );
}
