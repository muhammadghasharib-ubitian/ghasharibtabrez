import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { BadgeCheck, Check } from "lucide-react";
import { AmbientBackground } from "@/components/AmbientBackground";
import { LinkCard } from "@/components/LinkCard";
import { supabase } from "@/integrations/supabase/client";
import { getIcon } from "@/lib/icons";
import { trackClick, warmGeo } from "@/lib/track";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";

const SITE_URL = "https://ghasharibtabrez.netlify.app/";
const OG_IMAGE =
  "https://bpxdsyfqdbgxpgxflrrf.supabase.co/storage/v1/object/public/avatars/ghasharib-headshot.png";

const PAGE_TITLE = "Muhammad Ghasharib Tabrez | Freelance Software Engineer";
const PAGE_DESCRIPTION =
  "Freelance software engineer in Karachi, Pakistan building custom SaaS platforms, link-in-bio sites, landing pages, and admin dashboards.";

const FAQS: { q: string; a: string }[] = [
  {
    q: "What does Muhammad Ghasharib Tabrez build?",
    a: "Muhammad Ghasharib Tabrez is a freelance software engineer in Karachi, Pakistan who builds custom SaaS platforms, link-in-bio sites, landing pages, and admin dashboards using React, TypeScript, TanStack, Tailwind CSS, Supabase, and PostgreSQL.",
  },
  {
    q: "How are custom link-in-bio sites different from Linktree or Beacons?",
    a: "A custom link-in-bio site built by Muhammad Ghasharib Tabrez is coded specifically for your brand rather than hosted as a template on a subscription platform like Linktree or Beacons. You get full design control, your own domain, no third-party branding, and no recurring platform fees.",
  },
  {
    q: "What is the pricing model and typical turnaround time?",
    a: "Projects use one-time project pricing with no monthly platform fees, typically ranging from $200 to $500 depending on scope. Most custom link-in-bio sites and landing pages are delivered in a few days to a week.",
  },
  {
    q: "Do clients own the source code and hosting?",
    a: "Clients receive full ownership of the source code, database, and hosting setup upon handover. Your site runs on your own accounts so you are never locked into a third-party platform or dependent on a recurring subscription.",
  },
  {
    q: "Does Muhammad Ghasharib Tabrez work with remote and international clients?",
    a: "Muhammad Ghasharib Tabrez works remotely from Karachi, Pakistan with founders, creators, and businesses worldwide. All project communication, progress updates, and handovers are handled asynchronously over chat and email.",
  },
];

export const Route = createFileRoute("/")({
  component: Index,
  loader: async () => {
    const { data: profileRows } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: true })
      .limit(1);
    const profile = (profileRows?.[0] ?? null) as Profile | null;
    const { data: linkRows } = profile
      ? await supabase
          .from("links")
          .select("*")
          .eq("user_id", profile.id)
          .eq("is_active", true)
          .order("position")
      : { data: [] };
    const links = (linkRows ?? []) as LinkRow[];
    return {
      profile,
      links,
      publicUrls: links
        .map((link) => link.url)
        .filter((url) => /^https:\/\/[^/]+\.[^/]+/i.test(url)),
    };
  },
  head: ({ loaderData }) => {
    const sameAs = Array.from(new Set(loaderData?.publicUrls ?? []));

    return {
      meta: [
        { title: PAGE_TITLE },
        { name: "description", content: PAGE_DESCRIPTION },
        { name: "author", content: "Muhammad Ghasharib Tabrez" },
        { property: "og:title", content: PAGE_TITLE },
        { property: "og:description", content: PAGE_DESCRIPTION },
        { property: "og:url", content: SITE_URL },
        { property: "og:image", content: OG_IMAGE },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: PAGE_TITLE },
        { name: "twitter:description", content: PAGE_DESCRIPTION },
        { name: "twitter:image", content: OG_IMAGE },
        { property: "og:site_name", content: "Muhammad Ghasharib Tabrez" },
        { property: "og:locale", content: "en_US" },
        { property: "og:image:alt", content: "Muhammad Ghasharib Tabrez" },
        { name: "robots", content: "index, follow" },
      ],
      links: [
        { rel: "canonical", href: SITE_URL },
        {
          rel: "preconnect",
          href: "https://bpxdsyfqdbgxpgxflrrf.supabase.co",
          crossOrigin: "anonymous",
        },
        { rel: "preload", as: "image", href: OG_IMAGE, fetchPriority: "high" },
      ],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "ProfilePage",
                "@id": "https://ghasharibtabrez.netlify.app/#profilepage",
                url: SITE_URL,
                name: PAGE_TITLE,
                description: PAGE_DESCRIPTION,
                inLanguage: "en",
                mainEntity: { "@id": "https://ghasharibtabrez.netlify.app/#person" },
              },
              {
                "@type": "Person",
                "@id": "https://ghasharibtabrez.netlify.app/#person",
                name: "Muhammad Ghasharib Tabrez",
                alternateName: "Ghasharib Tabrez",
                jobTitle: "Freelance Software Engineer",
                image: OG_IMAGE,
                url: SITE_URL,
                description:
                  "Freelance software engineer in Karachi, Pakistan and software engineering student at UBIT, University of Karachi, building custom SaaS platforms, link-in-bio sites, landing pages, and admin dashboards.",
                address: {
                  "@type": "PostalAddress",
                  addressLocality: "Karachi",
                  addressCountry: "PK",
                },
                affiliation: {
                  "@type": "CollegeOrUniversity",
                  name: "UBIT, University of Karachi",
                },
                knowsAbout: [
                  "Custom SaaS platforms",
                  "Link-in-bio websites",
                  "Landing pages",
                  "Admin dashboards",
                  "React",
                  "TypeScript",
                  "TanStack",
                  "Tailwind CSS",
                  "Supabase",
                  "PostgreSQL",
                ],
                sameAs,
              },
              {
                "@type": "WebSite",
                "@id": "https://ghasharibtabrez.netlify.app/#website",
                name: "Muhammad Ghasharib Tabrez",
                url: SITE_URL,
                inLanguage: "en",
              },
              {
                "@type": "FAQPage",
                "@id": "https://ghasharibtabrez.netlify.app/#faq",
                mainEntity: FAQS.map((f) => ({
                  "@type": "Question",
                  name: f.q,
                  acceptedAnswer: { "@type": "Answer", text: f.a },
                })),
              },
            ],
          }),
        },
      ],
    };
  },
});

type Profile = {
  id: string;
  username: string;
  display_name: string;
  bio: string | null;
  avatar_url: string | null;
  verified: boolean;
};

type LinkRow = {
  id: string;
  label: string;
  sub: string | null;
  url: string;
  icon: string | null;
  icon_bg: string | null;
  position: number;
  display_style?: "card" | "circle" | "auto" | null;
  copy_on_click?: boolean | null;
  copy_value?: string | null;
};

function copyText(text: string) {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text);
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  document.execCommand("copy");
  document.body.removeChild(ta);
  return Promise.resolve();
}

function getEmailAddress(link: LinkRow) {
  const icon = link.icon?.toLowerCase();
  if (icon !== "mail" && icon !== "gmail") return null;

  const address = link.url.trim().replace(/^mailto:/i, "");
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address) ? address : null;
}

function getSafeHref(url: string): string {
  const trimmed = url.trim();
  if (/^(https?:\/\/|mailto:)/i.test(trimmed)) return trimmed;
  return "#";
}

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

function FAQItem({
  question,
  answer,
  isOpen,
  onToggle,
}: {
  question: string;
  answer: string;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const id = useId();
  const bodyRef = useRef<HTMLDivElement>(null);
  const answerRef = useRef<HTMLDivElement>(null);
  const measuredHeightRef = useRef(0);
  const isOpenRef = useRef(isOpen);
  isOpenRef.current = isOpen;

  const panelId = `${id}-panel`;
  const buttonId = `${id}-button`;

  useEffect(() => {
    const answerEl = answerRef.current;
    const bodyEl = bodyRef.current;
    if (!answerEl || !bodyEl) return;

    const measure = () => {
      const next = answerEl.getBoundingClientRect().height || answerEl.scrollHeight;
      measuredHeightRef.current = next;
      if (isOpenRef.current) {
        bodyEl.style.height = `${next}px`;
      }
    };

    measure();

    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(measure).catch(() => {});
    }

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure, { passive: true });
      return () => window.removeEventListener("resize", measure);
    }

    const observer = new ResizeObserver(measure);
    observer.observe(answerEl);
    return () => observer.disconnect();
  }, [answer]);

  useIsomorphicLayoutEffect(() => {
    const bodyEl = bodyRef.current;
    const answerEl = answerRef.current;
    if (!bodyEl || !answerEl) return;

    if (isOpen) {
      const h =
        measuredHeightRef.current ||
        answerEl.getBoundingClientRect().height ||
        answerEl.scrollHeight;
      measuredHeightRef.current = h;
      bodyEl.style.height = `${h}px`;
    } else {
      bodyEl.style.height = "0px";
    }
  }, [isOpen]);

  return (
    <div
      data-open={isOpen}
      className="faq-item rounded-[20px] border border-white/[0.08] bg-white/[0.04]"
    >
      <h3 className="m-0">
        <button
          id={buttonId}
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          aria-controls={panelId}
          className="faq-trigger flex w-full min-h-[48px] select-none items-center justify-between gap-3 ps-4 pe-3.5 py-3.5 text-start text-[0.875rem] font-semibold leading-snug tracking-tight text-white"
        >
          <span>{question}</span>
          <svg
            className="faq-chevron h-4 w-4 shrink-0 text-white/50"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M4 6l4 4 4-4"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </h3>
      <div
        ref={bodyRef}
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        className="faq-body"
        style={{ height: 0 }}
        inert={!isOpen}
      >
        <div ref={answerRef} className="faq-body-inner">
          <p className="px-4 pb-4 text-[0.8125rem] leading-[1.6] text-white/75">{answer}</p>
        </div>
      </div>
    </div>
  );
}

const SOCIAL_ICONS = new Set([
  "instagram",
  "twitter",
  "x",
  "tiktok",
  "youtube",
  "facebook",
  "github",
  "linkedin",
  "twitch",
  "spotify",
  "dribbble",
  "behance",
  "pinterest",
  "messenger",
  "snapchat",
  "reddit",
  "flickr",
  "discord",
  "threads",
  "figma",
  "whatsapp",
  "telegram",
  "mail",
  "gmail",
  "fiverr",
  "upwork",
]);

function Index() {
  const { profile, links } = Route.useLoaderData();
  const [loading] = useState(false);

  useEffect(() => {
    warmGeo();
  }, []);

  const { primary, socials } = useMemo(() => {
    const socials: LinkRow[] = [];
    const primary: LinkRow[] = [];
    for (const l of links) {
      const style = l.display_style ?? "auto";
      const isCircle =
        style === "circle" || (style === "auto" && !!l.icon && SOCIAL_ICONS.has(l.icon));
      if (isCircle) socials.push(l);
      else primary.push(l);
    }
    return { primary, socials };
  }, [links]);

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [openFAQ, setOpenFAQ] = useState<string | null>(null);

  const handleClick = (l: LinkRow) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    trackClick(l.id);
    if (!l.copy_on_click) return;
    e.preventDefault();
    const value = getEmailAddress(l) || l.copy_value?.trim() || l.url.replace(/^mailto:/i, "");
    copyText(value);
    setCopiedId(l.id);
    toast.success("Copied", { description: value });
    window.setTimeout(() => setCopiedId((c) => (c === l.id ? null : c)), 2000);
  };

  return (
    <main className="bio-page relative min-h-[100vh] min-h-[100svh] w-full overflow-x-clip text-white">
      <AmbientBackground />
      <Toaster theme="dark" position="top-center" />

      <div className="relative z-10 mx-auto w-full max-w-[min(420px,100%)] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-[max(2.25rem,env(safe-area-inset-top))] pb-[max(2.5rem,env(safe-area-inset-bottom))] sm:px-5 sm:pt-16 sm:pb-12">
        {/* Hero */}
        <section className="flex flex-col items-center text-center">
          <div
            className="relative animate-fade-up rounded-full p-[1.5px] shadow-[0_10px_30px_-10px_rgba(0,0,0,0.6)]"
            style={{ background: "rgba(255,255,255,0.14)" }}
          >
            <img
              src="https://bpxdsyfqdbgxpgxflrrf.supabase.co/storage/v1/object/public/avatars/ghasharib-headshot.png"
              alt="Muhammad Ghasharib Tabrez"
              width={120}
              height={120}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className="h-[clamp(96px,26vw,120px)] w-[clamp(96px,26vw,120px)] rounded-full object-cover bg-[#0D1223] outline outline-1 -outline-offset-1 outline-white/10"
            />
          </div>

          <h1
            translate="no"
            className="mt-5 sm:mt-6 text-center font-bold tracking-[-0.015em] text-white leading-[1.15] animate-fade-up text-[1.3125rem] sm:text-[1.75rem]"
            style={{ animationDelay: "50ms" }}
          >
            Muhammad Ghasharib{" "}
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap align-baseline">
              Tabrez
              {profile?.verified && (
                <BadgeCheck
                  aria-label="Verified"
                  className="h-[18px] w-[18px] translate-y-[1px] fill-[#3B82F6] text-white shrink-0"
                />
              )}
            </span>
          </h1>

          {profile?.username && (
            <p
              translate="no"
              className="mt-1.5 text-[0.84375rem] sm:text-[0.875rem] font-medium text-white/60 animate-fade-up"
              style={{ animationDelay: "100ms" }}
            >
              @ghasharib.tabrez
            </p>
          )}

          <p
            className="mt-3.5 sm:mt-4 max-w-[23rem] text-[0.875rem] sm:text-[0.90625rem] leading-[1.55] text-white/75 animate-fade-up"
            style={{ animationDelay: "150ms" }}
          >
            I am Muhammad Ghasharib Tabrez, a freelance software engineer in Karachi, Pakistan and a
            software engineering student at UBIT, University of Karachi. I build custom SaaS
            platforms, link-in-bio sites, landing pages, and admin dashboards for founders,
            creators, and businesses.
          </p>
        </section>

        {/* Primary links */}
        <section
          aria-label="Featured links"
          className="mt-9 sm:mt-12 flex flex-col gap-2.5 sm:gap-3"
        >
          {primary.map((l, i) => (
            <LinkCard
              key={l.id}
              icon={getIcon(l.icon)}
              label={l.label}
              sub={l.sub}
              href={getSafeHref(l.url)}
              delay={Math.min(150 + i * 35, 250)}
              onClick={handleClick(l)}
              copyMode={!!l.copy_on_click}
              copied={copiedId === l.id}
            />
          ))}

          {!loading && links.length === 0 && (
            <div className="rounded-[22px] border border-white/[0.08] bg-white/[0.03] px-5 py-10 text-center text-[0.875rem] text-white/65">
              No published links yet. Check back soon.
            </div>
          )}
        </section>

        {/* Socials */}
        {socials.length > 0 && (
          <section
            aria-label="Social links"
            className="mt-8 sm:mt-10 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 animate-fade-up"
            style={{ animationDelay: "250ms" }}
          >
            {socials.map((s) => {
              const Icon = getIcon(s.icon);
              const isCopied = copiedId === s.id;
              const emailAddress = getEmailAddress(s);
              return (
                <a
                  key={s.id}
                  href={getSafeHref(s.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleClick(s)}
                  aria-label={
                    s.copy_on_click ? `Copy ${emailAddress ?? s.label}` : (emailAddress ?? s.label)
                  }
                  title={isCopied ? "Copied!" : (emailAddress ?? s.label)}
                  data-brand={s.icon?.toLowerCase() ?? "link"}
                  className="social-brand-outline bio-social group flex h-12 w-12 sm:h-11 sm:w-11 shrink-0 select-none items-center justify-center rounded-full border-[1.5px] bg-transparent text-white/90 active:bg-white/[0.08] touch-manipulation"
                >
                  {s.copy_on_click ? (
                    <span className="grid place-items-center">
                      <span
                        className={`[grid-area:1/1] inline-flex transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:scale-100 ${
                          isCopied ? "scale-100 opacity-100" : "scale-50 opacity-0"
                        }`}
                      >
                        <Check
                          className="h-[20px] w-[20px]"
                          strokeWidth={2.25}
                          aria-hidden="true"
                        />
                      </span>
                      <span
                        className={`[grid-area:1/1] inline-flex transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:scale-100 ${
                          isCopied ? "scale-50 opacity-0" : "scale-100 opacity-100"
                        }`}
                      >
                        <Icon
                          className="h-[21px] w-[21px] sm:h-[20px] sm:w-[20px]"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      </span>
                    </span>
                  ) : (
                    <Icon
                      className="h-[21px] w-[21px] sm:h-[20px] sm:w-[20px]"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  )}
                </a>
              );
            })}
          </section>
        )}

        {/* FAQ */}
        <section className="mt-12 sm:mt-14 animate-fade-up" style={{ animationDelay: "280ms" }}>
          <h2 className="mb-3.5 text-center text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-white/60">
            Frequently Asked Questions
          </h2>
          <div className="flex flex-col gap-2.5">
            {FAQS.map((f) => (
              <FAQItem
                key={f.q}
                question={f.q}
                answer={f.a}
                isOpen={openFAQ === f.q}
                onToggle={() => setOpenFAQ((current) => (current === f.q ? null : f.q))}
              />
            ))}
          </div>
        </section>

        {/* Footer */}
        <footer
          className="mt-12 sm:mt-16 flex items-center justify-center text-center animate-fade-up"
          style={{ animationDelay: "300ms" }}
        >
          <span className="text-[0.75rem] text-white/55">
            © {new Date().getFullYear()} <span translate="no">Muhammad Ghasharib Tabrez</span> ·
            Custom link in bio developer
          </span>
        </footer>
      </div>
    </main>
  );
}
