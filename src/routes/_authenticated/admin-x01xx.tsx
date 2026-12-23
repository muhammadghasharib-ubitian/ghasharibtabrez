import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator,
} from "@/components/ui/command";
import { toast, Toaster } from "sonner";
import {
  ArrowLeft, Trash2, Plus, LogOut, ExternalLink, Eye, EyeOff, Loader2,
  Upload, BarChart3, GripVertical, BadgeCheck, Smartphone, Tablet, Monitor, Globe2, Sparkles,
  LayoutDashboard, Link2, Palette, LineChart, Wand2, Settings as SettingsIcon, CreditCard,
  Menu, Search, Command as CommandIcon, MousePointerClick, Eye as EyeIcon,
} from "lucide-react";
import { ICONS, ICON_KEYS, GRADIENT_PRESETS, getIcon } from "@/lib/icons";
import { ThemeToggle } from "@/components/ThemeToggle";
import { BackgroundThemePicker } from "@/components/BackgroundThemePicker";
import {
  DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy, arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell,
} from "recharts";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/admin-x01xx")({
  component: Admin,
  head: () => ({
    meta: [
      { title: "Ghasharib Tabrez | Admin" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "description", content: "Manage Muhammad Ghasharib's profile, links, themes, and analytics." },
      { property: "og:title", content: "Admin | Muhammad Ghasharib Tabrez" },
      { property: "og:description", content: "Manage Muhammad Ghasharib's profile, links, themes, and analytics." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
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
  user_id: string;
  label: string;
  sub: string | null;
  url: string;
  icon: string | null;
  icon_bg: string | null;
  position: number;
  is_active: boolean;
  display_style?: "card" | "circle" | "auto" | null;
  copy_on_click?: boolean | null;
  copy_value?: string | null;
};


type ClickRow = {
  link_id: string;
  clicked_at: string;
  device: string | null;
  browser: string | null;
  os: string | null;
  country: string | null;
  country_code: string | null;
};

type SectionId =
  | "overview" | "links" | "themes" | "analytics"
  | "appearance" | "settings" | "billing";

const NAV_GROUPS: {
  heading: string;
  items: { id: SectionId; label: string; icon: React.ComponentType<any> }[];
}[] = [
  {
    heading: "Edit your site",
    items: [
      { id: "overview", label: "Dashboard", icon: LayoutDashboard },
      { id: "links",    label: "Buttons & Links", icon: Link2 },
      { id: "settings", label: "Branding & Profile", icon: SettingsIcon },
    ],
  },
  {
    heading: "Customize",
    items: [
      { id: "themes",     label: "Themes", icon: Palette },
      { id: "appearance", label: "Theme & Effects", icon: Wand2 },
    ],
  },
  {
    heading: "Insights",
    items: [
      { id: "analytics", label: "Analytics", icon: LineChart },
      { id: "billing",   label: "Billing",   icon: CreditCard },
    ],
  },
];

const NAV: { id: SectionId; label: string; icon: React.ComponentType<any> }[] =
  NAV_GROUPS.flatMap((g) => g.items);


function Admin() {
  const nav = useNavigate();
  const [userId, setUserId] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [links, setLinks] = useState<LinkRow[]>([]);
  const [clicks, setClicks] = useState<ClickRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [section, setSection] = useState<SectionId>("overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      const u = data.user;
      if (!u) return;
      setUserId(u.id);
      const { data: prof } = await supabase
        .from("profiles").select("*").eq("id", u.id).maybeSingle();
      if (prof) setProfile(prof);
      const { data: ls } = await supabase
        .from("links").select("*").eq("user_id", u.id).order("position");
      setLinks(ls ?? []);
      const linkIds = (ls ?? []).map((l) => l.id);
      if (linkIds.length) {
        const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
        const { data: cs } = await supabase
          .from("link_clicks")
          .select("link_id, clicked_at, device, browser, os, country, country_code")
          .in("link_id", linkIds).gte("clicked_at", since);
        setClicks((cs ?? []) as ClickRow[]);
      }
      setLoading(false);
    });
  }, []);

  // Ctrl/Cmd+K opens command palette
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  async function signOut() {
    await supabase.auth.signOut();
    nav({ to: "/login" });
  }

  if (loading) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center text-sm text-muted-foreground">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading…
      </div>
    );
  }

  if (!profile) {
    return (
      <CreateProfile
        userId={userId!}
        onCreated={(p) => setProfile(p)}
        onSignOut={signOut}
      />
    );
  }

  function goto(id: SectionId) {
    setSection(id);
    setMobileNavOpen(false);
    setCmdOpen(false);
  }

  const currentLabel = NAV.find((n) => n.id === section)?.label ?? "Admin";

  return (
    <div className="admin-hacker relative min-h-[100dvh] bg-background">
      <Toaster position="top-center" richColors />

      {/* Hacker-green ambience — scoped to the admin panel only */}
      <div aria-hidden className="admin-hacker-backdrop">
        <div className="admin-glow" />
      </div>

      {/* Desktop sidebar */}
      <SidebarNav
        section={section}
        profile={profile}
        onSelect={goto}
        onSignOut={signOut}
        className="admin-sidebar hidden lg:flex fixed inset-y-0 left-0 z-30 w-[240px] border-r border-border/60 bg-card/50 backdrop-blur-xl"
      />

      <div className="relative z-10 lg:pl-[240px]">
        {/* Top bar */}
        <header className="sticky top-0 z-20 border-b border-border/60 bg-background/85 backdrop-blur-xl">
          <div className="flex h-14 items-center gap-2 px-3 sm:px-5">
            <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden shrink-0" aria-label="Open navigation">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="admin-hacker w-[260px] p-0">
                <SidebarNav
                  section={section}
                  profile={profile}
                  onSelect={goto}
                  onSignOut={signOut}
                  className="flex h-full"
                />
              </SheetContent>
            </Sheet>

            <div className="min-w-0 flex-1">
              <p className="admin-dash-label text-[11px] font-medium uppercase">
                Dashboard
              </p>
              <h1 className="truncate text-sm font-semibold leading-tight">{currentLabel}</h1>
            </div>

            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="hidden md:inline-flex items-center gap-2 rounded-lg border border-border/70 bg-background/60 px-3 py-1.5 text-xs text-muted-foreground shadow-sm transition hover:bg-accent/60 hover:text-foreground"
              aria-label="Open command menu"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Search or jump to…</span>
              <span className="ml-2 inline-flex items-center gap-0.5 rounded border border-border bg-muted/50 px-1.5 py-0.5 text-[10px] font-medium">
                <CommandIcon className="h-2.5 w-2.5" /> K
              </span>
            </button>

            <div className="flex shrink-0 items-center gap-1">
              <Button
                variant="ghost" size="icon" className="md:hidden"
                aria-label="Command menu" onClick={() => setCmdOpen(true)}
              >
                <Search className="h-4 w-4" />
              </Button>
              <BackgroundThemePicker />
              <ThemeToggle className="h-10 w-10" />
              <Button
                variant="ghost" size="sm" className="hidden sm:inline-flex"
                onClick={() => window.open("/", "_blank")}
              >
                <ExternalLink className="h-3.5 w-3.5 sm:mr-1.5" />
                <span className="hidden sm:inline">View site</span>
              </Button>
            </div>
          </div>
        </header>

        {/* Main content — always scrollable */}
        <main className="mx-auto w-full max-w-6xl px-3 pt-5 sm:px-6 sm:pt-8 pb-[max(6rem,env(safe-area-inset-bottom))]">
          {section === "overview"   && <OverviewSection profile={profile} links={links} clicks={clicks} onGo={goto} />}
          {section === "links"      && <LinksManager userId={userId!} links={links} setLinks={setLinks} />}
          {section === "themes"     && <ThemesSection />}
          {section === "analytics"  && <Analytics links={links} clicks={clicks} />}
          {section === "appearance" && <AppearanceSection />}
          {section === "settings"   && <ProfileEditor profile={profile} setProfile={setProfile} />}
          {section === "billing"    && <BillingSection />}
        </main>
      </div>

      {/* Command menu */}
      <CommandDialog open={cmdOpen} onOpenChange={setCmdOpen}>
        <CommandInput placeholder="Search or run a command…" />
        <CommandList>
          <CommandEmpty>No results.</CommandEmpty>
          <CommandGroup heading="Navigate">
            {NAV.map((n) => (
              <CommandItem key={n.id} onSelect={() => goto(n.id)}>
                <n.icon className="mr-2 h-4 w-4" /> {n.label}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Actions">
            <CommandItem onSelect={() => { goto("links"); }}>
              <Plus className="mr-2 h-4 w-4" /> Create new link
            </CommandItem>
            <CommandItem onSelect={() => window.open("/", "_blank")}>
              <ExternalLink className="mr-2 h-4 w-4" /> View public site
            </CommandItem>
            <CommandItem onSelect={() => { goto("analytics"); }}>
              <BarChart3 className="mr-2 h-4 w-4" /> Open analytics
            </CommandItem>
            <CommandItem onSelect={() => { goto("themes"); }}>
              <Palette className="mr-2 h-4 w-4" /> Open theme editor
            </CommandItem>
            <CommandItem onSelect={signOut}>
              <LogOut className="mr-2 h-4 w-4" /> Sign out
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </div>
  );
}

/* ---------------- Sidebar Navigation ---------------- */
function SidebarNav({
  section, profile, onSelect, onSignOut, className,
}: {
  section: SectionId;
  profile: Profile;
  onSelect: (id: SectionId) => void;
  onSignOut: () => void;
  className?: string;
}) {
  const nav = useNavigate();
  return (
    <aside className={cn("flex-col", className)}>
      <div className="flex items-center gap-2 px-4 py-4">
        <button
          onClick={() => nav({ to: "/" })}
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-primary text-primary-foreground shadow-card"
          aria-label="Back to site"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div className="min-w-0">
          <p className="truncate text-[13px] font-semibold leading-tight">Link Hub</p>
          <p className="admin-mono truncate text-[11px] text-muted-foreground">Creator Console</p>
        </div>
      </div>

      <div className="mx-3 mb-3 rounded-xl border border-border/60 bg-background/60 p-3">
        <div className="flex items-center gap-2.5">
          <img
            src={profile.avatar_url || `https://api.dicebear.com/9.x/initials/svg?seed=${profile.display_name}`}
            alt="" className="h-9 w-9 shrink-0 rounded-full object-cover ring-2 ring-border"
          />
          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold leading-tight flex items-center gap-1">
              {profile.display_name}
              {profile.verified && <BadgeCheck className="h-3 w-3 fill-[var(--verified)] text-white" />}
            </p>
            <p className="truncate text-[11px] text-muted-foreground">@{profile.username}</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-4 overflow-y-auto px-2 py-1">
        {NAV_GROUPS.map((group) => (
          <div key={group.heading} className="space-y-0.5">
            <p className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
              {group.heading}
            </p>
            {group.items.map((n) => {
              const active = n.id === section;
              return (
                <button
                  key={n.id}
                  onClick={() => onSelect(n.id)}
                  className={cn(
                    "group flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors",
                    active
                      ? "admin-nav-active shadow-card"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground"
                  )}
                >
                  <n.icon className={cn("h-4 w-4 shrink-0", active ? "" : "text-muted-foreground group-hover:text-foreground")} />
                  <span className="truncate">{n.label}</span>
                </button>
              );
            })}
          </div>
        ))}
      </nav>


      <div className="border-t border-border/60 p-3">
        <button
          onClick={onSignOut}
          className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <LogOut className="h-4 w-4" /> Sign out
        </button>
      </div>
    </aside>
  );
}

/* ---------------- Overview ---------------- */
function OverviewSection({
  profile, links, clicks, onGo,
}: { profile: Profile; links: LinkRow[]; clicks: ClickRow[]; onGo: (s: SectionId) => void }) {
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  const last24h = clicks.filter((c) => now - new Date(c.clicked_at).getTime() < day).length;
  const last7   = clicks.filter((c) => now - new Date(c.clicked_at).getTime() < 7 * day).length;
  const active = links.filter((l) => l.is_active).length;

  const byLink = new Map<string, number>();
  for (const c of clicks) byLink.set(c.link_id, (byLink.get(c.link_id) ?? 0) + 1);
  const top = [...links].sort((a, b) => (byLink.get(b.id) ?? 0) - (byLink.get(a.id) ?? 0)).slice(0, 4);

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">
          Welcome back, {profile.display_name.split(" ")[0]}.
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Here's what's happening with your profile today.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatKpi label="Clicks · 24h" value={last24h} icon={MousePointerClick} />
        <StatKpi label="Clicks · 7 days" value={last7} icon={LineChart} />
        <StatKpi label="Active links" value={active} icon={Link2} />
        <StatKpi label="Total links" value={links.length} icon={EyeIcon} />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2 p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold">Top performing links</h3>
            <Button size="sm" variant="ghost" className="text-xs" onClick={() => onGo("analytics")}>
              View analytics →
            </Button>
          </div>
          {top.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-8 text-center">
              <p className="text-sm font-medium">No clicks yet</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Share your profile to start collecting analytics.
              </p>
              <Button size="sm" className="mt-4" onClick={() => onGo("links")}>
                <Plus className="mr-1.5 h-3.5 w-3.5" /> Add a link
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {top.map((l) => {
                const Icon = getIcon(l.icon);
                const count = byLink.get(l.id) ?? 0;
                const max = Math.max(1, ...top.map((x) => byLink.get(x.id) ?? 0));
                return (
                  <div key={l.id} className="space-y-1.5">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-7 w-7 items-center justify-center rounded-md text-white"
                            style={{ background: l.icon_bg || GRADIENT_PRESETS[0].value }}>
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <span className="flex-1 truncate text-sm font-medium">{l.label}</span>
                      <span className="text-sm tabular-nums text-muted-foreground">{count}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                      <div className="h-full bg-gradient-primary" style={{ width: `${(count / max) * 100}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <h3 className="mb-4 text-sm font-semibold">Quick actions</h3>
          <div className="space-y-2">
            <QuickAction icon={Plus}         label="Create new link"  onClick={() => onGo("links")} />
            <QuickAction icon={Palette}      label="Change theme"     onClick={() => onGo("themes")} />
            <QuickAction icon={SettingsIcon} label="Edit profile"     onClick={() => onGo("settings")} />
            <QuickAction icon={ExternalLink} label="View public site" onClick={() => window.open("/", "_blank")} />
          </div>
        </Card>
      </div>
    </div>
  );
}

function StatKpi({ label, value, icon: Icon }: { label: string; value: number; icon: React.ComponentType<any> }) {
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
        <Icon className="h-3.5 w-3.5 text-muted-foreground" />
      </div>
      <p className="mt-2 text-2xl font-bold tabular-nums tracking-tight">{value}</p>
    </Card>
  );
}

function QuickAction({ icon: Icon, label, onClick }: { icon: React.ComponentType<any>; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-2.5 rounded-lg border border-border/60 bg-background/60 px-3 py-2.5 text-sm font-medium transition hover:border-border hover:bg-accent"
    >
      <Icon className="h-4 w-4 text-muted-foreground" />
      <span className="flex-1 text-left">{label}</span>
      <span className="text-muted-foreground">→</span>
    </button>
  );
}

/* ---------------- Themes / Appearance / Billing placeholders ---------------- */
function ThemesSection() {
  return (
    <div className="animate-fade-up space-y-4">
      <div>
        <h2 className="text-xl font-bold tracking-tight">Themes</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Choose a background theme for your public page.
        </p>
      </div>
      <Card className="p-6">
        <p className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">Background</p>
        <BackgroundThemePicker />
        <p className="mt-4 text-xs text-muted-foreground">
          A full theme editor (colors, typography, buttons, layouts) is coming soon.
        </p>
      </Card>
    </div>
  );
}

function AppearanceSection() {
  return (
    <div className="animate-fade-up space-y-4">
      <div>
        <h2 className="text-xl font-bold tracking-tight">Appearance</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Toggle light/dark and other visual preferences.
        </p>
      </div>
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium">Color mode</p>
            <p className="text-xs text-muted-foreground">Switch between light and dark UI.</p>
          </div>
          <ThemeToggle className="h-10 w-10" />
        </div>
      </Card>
    </div>
  );
}

function BillingSection() {
  return (
    <div className="animate-fade-up space-y-4">
      <div>
        <h2 className="text-xl font-bold tracking-tight">Billing</h2>
        <p className="mt-1 text-sm text-muted-foreground">Manage your plan and subscription.</p>
      </div>
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold">Free plan</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Unlimited links · Basic analytics · Custom themes
            </p>
          </div>
          <Badge variant="secondary" className="text-[10px]">Current</Badge>
        </div>
        <div className="mt-5 rounded-xl border border-dashed border-border p-5 text-center">
          <p className="text-sm font-medium">Pro plans launching soon</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Custom domains, advanced analytics, verified badge, and priority support.
          </p>
          <Button size="sm" variant="outline" className="mt-4" disabled>Notify me</Button>
        </div>
      </Card>
    </div>
  );
}

/* ---------------- Live Preview ---------------- */
function LivePreview({ profile, links }: { profile: Profile; links: LinkRow[] }) {
  const active = links.filter((l) => l.is_active);
  return (
    <div
      className="overflow-hidden rounded-[2rem] border border-border shadow-card-hover"
      style={{ background: "var(--gradient-bg)" }}
    >
      <div className="h-7 bg-foreground/5" />
      <div className="max-h-[640px] overflow-y-auto px-5 pb-6 pt-5">
        <div className="flex flex-col items-center text-center">
          <div className="rounded-full bg-gradient-ring p-[2px]">
            <div className="rounded-full bg-background p-[2px]">
              <img
                src={profile.avatar_url || `https://api.dicebear.com/9.x/initials/svg?seed=${profile.display_name}`}
                alt="" className="h-20 w-20 rounded-full object-cover"
              />
            </div>
          </div>
          <h2 className="mt-3 flex items-center gap-1 text-lg font-bold tracking-tight">
            {profile.display_name}
            {profile.verified && <BadgeCheck className="h-4 w-4 fill-[var(--verified)] text-white" />}
          </h2>
          <p className="text-xs font-medium text-primary">@{profile.username}</p>
          {profile.bio && <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{profile.bio}</p>}
        </div>
        <div className="mt-5 flex flex-col gap-2.5">
          {active.map((l) => {
            const Icon = getIcon(l.icon);
            return (
              <div key={l.id} className="flex items-center gap-3 rounded-2xl glass px-3 py-2.5 shadow-card">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl text-white"
                      style={{ background: l.icon_bg || GRADIENT_PRESETS[0].value }}>
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold">{l.label}</p>
                  {l.sub && <p className="truncate text-[10px] text-muted-foreground">{l.sub}</p>}
                </div>
              </div>
            );
          })}
          {active.length === 0 && (
            <p className="rounded-2xl border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
              No visible links yet.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------- Create profile ---------------- */
function CreateProfile({
  userId, onCreated, onSignOut,
}: { userId: string; onCreated: (p: Profile) => void; onSignOut: () => void }) {
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [saving, setSaving] = useState(false);

  async function create() {
    if (!username.trim() || !displayName.trim()) return;
    setSaving(true);
    const { data, error } = await supabase.from("profiles").insert({
      id: userId, username: username.trim(), display_name: displayName.trim(),
    }).select().single();
    setSaving(false);
    if (error) return toast.error(error.message);
    onCreated(data as Profile);
    toast.success("Profile created");
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-5">
      <Toaster position="top-center" richColors />
      <Card className="w-full p-6">
        <h1 className="text-xl font-bold tracking-tight">Set up your profile</h1>
        <p className="mt-1 text-sm text-muted-foreground">A few details to get started.</p>
        <div className="mt-5 space-y-4">
          <div className="space-y-1.5">
            <Label>Username</Label>
            <Input value={username} onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))} placeholder="yourhandle" />
          </div>
          <div className="space-y-1.5">
            <Label>Display name</Label>
            <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Your Name" />
          </div>
          <div className="flex gap-2 pt-2">
            <Button onClick={create} disabled={saving} className="flex-1">
              {saving ? "Creating…" : "Create profile"}
            </Button>
            <Button variant="outline" onClick={onSignOut}>Sign out</Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

/* ---------------- Profile editor ---------------- */
function ProfileEditor({
  profile, setProfile,
}: { profile: Profile; setProfile: (p: Profile) => void }) {
  const [form, setForm] = useState<Profile>(profile);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  async function save() {
    setSaving(true);
    const { error } = await supabase.from("profiles").update({
      username: form.username,
      display_name: form.display_name,
      bio: form.bio,
      verified: form.verified,
    }).eq("id", form.id);
    setSaving(false);
    if (error) return toast.error(error.message);
    setProfile(form);
    toast.success("Profile saved");
  }

  async function uploadAvatar(file: File) {
    setUploading(true);
    const ext = file.name.split(".").pop() ?? "jpg";
    const path = `${form.id}/${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage.from("avatars").upload(path, file, { upsert: true });
    if (upErr) { setUploading(false); return toast.error(upErr.message); }
    const { data: pub } = supabase.storage.from("avatars").getPublicUrl(path);
    const url = pub.publicUrl;
    const { error } = await supabase.from("profiles").update({ avatar_url: url }).eq("id", form.id);
    setUploading(false);
    if (error) return toast.error(error.message);
    setForm({ ...form, avatar_url: url });
    setProfile({ ...form, avatar_url: url });
    toast.success("Avatar updated");
  }

  return (
    <Card className="p-6">
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-5">
        <div className="relative shrink-0">
          <img
            src={form.avatar_url || "https://api.dicebear.com/9.x/initials/svg?seed=" + form.display_name}
            alt="" className="h-20 w-20 rounded-full object-cover ring-2 ring-border"
          />
        </div>
        <div className="min-w-0">
          <Label className="cursor-pointer">
            <input
              type="file" accept="image/*" hidden
              onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadAvatar(f); }}
            />
            <span className="inline-flex items-center gap-1.5 rounded-md border border-input bg-background px-3 py-1.5 text-xs font-medium hover:bg-accent">
              {uploading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Upload className="h-3 w-3" />}
              {uploading ? "Uploading…" : "Change avatar"}
            </span>
          </Label>
          <p className="mt-1.5 text-xs text-muted-foreground">PNG / JPG, square recommended.</p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Username</Label>
          <Input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "") })} />
        </div>
        <div className="space-y-1.5">
          <Label>Display name</Label>
          <Input value={form.display_name} onChange={(e) => setForm({ ...form, display_name: e.target.value })} />
        </div>
      </div>

      <div className="mt-4 space-y-1.5">
        <Label>Bio</Label>
        <Textarea rows={3} value={form.bio ?? ""} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder="Tell people who you are." />
      </div>

      <div className="mt-4 flex items-center justify-between rounded-lg border p-3">
        <div>
          <p className="text-sm font-medium">Verified badge</p>
          <p className="text-xs text-muted-foreground">Show a check next to your name.</p>
        </div>
        <Switch checked={form.verified} onCheckedChange={(v) => setForm({ ...form, verified: v })} />
      </div>

      <Button onClick={save} disabled={saving} className="mt-5">
        {saving ? "Saving…" : "Save changes"}
      </Button>
    </Card>
  );
}

/* ---------------- Links manager ---------------- */
function LinksManager({
  userId, links, setLinks,
}: { userId: string; links: LinkRow[]; setLinks: (l: LinkRow[]) => void }) {
  const [adding, setAdding] = useState(false);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  async function addLink() {
    setAdding(true);
    const nextPos = links.length ? Math.max(...links.map((l) => l.position)) + 1 : 0;
    const { data, error } = await supabase.from("links").insert({
      user_id: userId,
      label: "New link",
      url: "https://",
      icon: "link",
      icon_bg: GRADIENT_PRESETS[0].value,
      position: nextPos,
      is_active: true,
    }).select().single();
    setAdding(false);
    if (error) return toast.error(error.message);
    setLinks([...links, data as LinkRow]);
  }

  const DEMO_LINKS = [
    { label: "Client Portal",        sub: "Access active projects, invoices, and deliverables.", url: "https://example.com/portal",    icon: "briefcase", icon_bg: "linear-gradient(135deg, oklch(0.32 0.02 270), oklch(0.18 0.01 270))" },
    { label: "SaaS Dashboard",       sub: "Internal analytics and operational workspace.",       url: "https://example.com/dashboard", icon: "zap",       icon_bg: "linear-gradient(135deg, oklch(0.55 0.18 250), oklch(0.4 0.16 260))" },
    { label: "Brand Guidelines",     sub: "Typography, colors, and design system assets.",       url: "https://example.com/brand",     icon: "book",      icon_bg: "linear-gradient(135deg, oklch(0.6 0.14 25), oklch(0.45 0.16 15))" },
    { label: "UI Design System",     sub: "Production-ready components and layouts.",            url: "https://example.com/design",    icon: "figma",     icon_bg: "linear-gradient(135deg, oklch(0.55 0.2 295), oklch(0.42 0.18 285))" },
    { label: "Mobile App Prototype", sub: "Interactive mobile onboarding experience.",           url: "https://example.com/prototype", icon: "sparkles",  icon_bg: "linear-gradient(135deg, oklch(0.6 0.16 320), oklch(0.45 0.18 340))" },
    { label: "Marketing Assets",     sub: "Campaign creatives and launch materials.",            url: "https://example.com/marketing", icon: "camera",    icon_bg: "linear-gradient(135deg, oklch(0.62 0.16 60), oklch(0.5 0.18 40))" },
    { label: "Website Redesign",     sub: "Modern responsive company website overhaul.",         url: "https://example.com/website",   icon: "globe",     icon_bg: "linear-gradient(135deg, oklch(0.55 0.14 200), oklch(0.4 0.14 220))" },
    { label: "Content Library",      sub: "Shared videos, documents, and media resources.",      url: "https://example.com/library",   icon: "video",     icon_bg: "linear-gradient(135deg, oklch(0.5 0.12 160), oklch(0.38 0.14 170))" },
  ];

  async function seedDemo() {
    setAdding(true);
    const existing = new Set(links.map((l) => l.label));
    let pos = links.length ? Math.max(...links.map((l) => l.position)) + 1 : 0;
    const rows = DEMO_LINKS
      .filter((d) => !existing.has(d.label))
      .map((d) => ({ ...d, user_id: userId, position: pos++, is_active: true }));
    if (rows.length === 0) {
      setAdding(false);
      return toast.info("Demo links already added");
    }
    const { data, error } = await supabase.from("links").insert(rows).select();
    setAdding(false);
    if (error) return toast.error(error.message);
    setLinks([...links, ...((data ?? []) as LinkRow[])]);
    toast.success(`Added ${rows.length} demo links`);
  }


  async function update(id: string, patch: Partial<LinkRow>) {
    setLinks(links.map((l) => (l.id === id ? { ...l, ...patch } : l)));
    const { error } = await supabase.from("links").update(patch).eq("id", id);
    if (error) toast.error(error.message);
  }

  async function remove(id: string) {
    setLinks(links.filter((l) => l.id !== id));
    const { error } = await supabase.from("links").delete().eq("id", id);
    if (error) toast.error(error.message);
    else toast.success("Link deleted");
  }

  async function onDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const oldIdx = links.findIndex((l) => l.id === active.id);
    const newIdx = links.findIndex((l) => l.id === over.id);
    if (oldIdx < 0 || newIdx < 0) return;
    const reordered = arrayMove(links, oldIdx, newIdx).map((l, i) => ({ ...l, position: i }));
    setLinks(reordered);
    // persist new positions
    await Promise.all(
      reordered.map((l) => supabase.from("links").update({ position: l.position }).eq("id", l.id)),
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Button onClick={addLink} disabled={adding} className="w-full sm:w-auto">
          <Plus className="mr-1.5 h-4 w-4" /> Add link
        </Button>
        <Button onClick={seedDemo} disabled={adding} variant="outline" className="w-full sm:w-auto">
          <Sparkles className="mr-1.5 h-4 w-4" /> Load demo links
        </Button>
      </div>


      {links.length === 0 && (
        <Card className="p-8 text-center text-sm text-muted-foreground">
          No links yet. Click "Add link" to create your first one.
        </Card>
      )}

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={links.map((l) => l.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-3">
            {links.map((l) => (
              <SortableLinkEditor
                key={l.id}
                link={l}
                onChange={(patch) => update(l.id, patch)}
                onDelete={() => remove(l.id)}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}

function SortableLinkEditor(props: {
  link: LinkRow;
  onChange: (patch: Partial<LinkRow>) => void;
  onDelete: () => void;
}) {
  const { link } = props;
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: link.id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
  };
  const Icon = getIcon(link.icon);

  return (
    <Card ref={setNodeRef} style={style} className="p-4">
      <div className="flex items-start gap-3">
        <button
          type="button"
          className="mt-1 flex h-7 w-7 cursor-grab items-center justify-center rounded-md text-muted-foreground hover:bg-accent active:cursor-grabbing"
          aria-label="Drag to reorder"
          {...attributes} {...listeners}
        >
          <GripVertical className="h-4 w-4" />
        </button>

        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white"
              style={{ background: link.icon_bg || GRADIENT_PRESETS[0].value }}>
          <Icon className="h-5 w-5" />
        </span>

        <div className="grid flex-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <Label className="text-xs">Label</Label>
            <Input value={link.label} onChange={(e) => props.onChange({ label: e.target.value })} />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Subtitle</Label>
            <Input value={link.sub ?? ""} onChange={(e) => props.onChange({ sub: e.target.value })} />
          </div>
          <div className="space-y-1 sm:col-span-2">
            <Label className="text-xs">URL</Label>
            <Input type="url" value={link.url} onChange={(e) => props.onChange({ url: e.target.value })} />
          </div>

          <div className="space-y-1">
            <Label className="text-xs">Icon</Label>
            <div className="flex flex-wrap gap-1.5 rounded-md border p-2">
              {ICON_KEYS.map((key) => {
                const I = ICONS[key];
                const active = link.icon === key;
                return (
                  <button
                    key={key} type="button"
                    onClick={() => props.onChange({ icon: key })}
                    className={`flex h-7 w-7 items-center justify-center rounded-md transition ${
                      active ? "bg-primary text-primary-foreground" : "hover:bg-accent"
                    }`}
                    title={key}
                  >
                    <I className="h-3.5 w-3.5" />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1">
            <Label className="text-xs">Color</Label>
            <div className="flex flex-wrap gap-1.5 rounded-md border p-2">
              {GRADIENT_PRESETS.map((g) => {
                const active = link.icon_bg === g.value;
                return (
                  <button
                    key={g.value} type="button"
                    onClick={() => props.onChange({ icon_bg: g.value })}
                    style={{ background: g.value }}
                    className={`h-7 w-7 rounded-md ring-offset-background transition ${active ? "ring-2 ring-primary ring-offset-2" : ""}`}
                    title={g.label}
                  />
                );
              })}
            </div>

          <div className="space-y-1 sm:col-span-2">
            <Label className="text-xs">Display style</Label>
            <div className="inline-flex rounded-md border p-1">
              {([
                { v: "auto", t: "Auto" },
                { v: "card", t: "Big card" },
                { v: "circle", t: "Circle icon" },
              ] as const).map((o) => {
                const active = (link.display_style ?? "auto") === o.v;
                return (
                  <button
                    key={o.v}
                    type="button"
                    onClick={() => props.onChange({ display_style: o.v })}
                    className={`rounded px-3 py-1.5 text-xs font-medium transition ${
                      active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent"
                    }`}
                  >
                    {o.t}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-muted-foreground">
            </p>
          </div>

          <div className="space-y-2 sm:col-span-2 rounded-md border p-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <Label className="text-xs">Tap to copy instead of opening</Label>
                <p className="text-[11px] text-muted-foreground">
                  Great for Gmail or Discord. One tap copies the value and shows “Copied”.
                </p>
              </div>
              <Switch
                checked={!!link.copy_on_click}
                onCheckedChange={(v) => props.onChange({ copy_on_click: v })}
              />
            </div>
            {link.copy_on_click && (
              <div className="space-y-1">
                <Label className="text-xs">Value to copy</Label>
                <Input
                  value={link.copy_value ?? ""}
                  placeholder="you@gmail.com or discord_username"
                  onChange={(e) => props.onChange({ copy_value: e.target.value })}
                />
              </div>
            )}
          </div>
        </div>


        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t pt-3">
        <div className="flex items-center gap-2">
          <Switch
            checked={link.is_active}
            onCheckedChange={(v) => props.onChange({ is_active: v })}
          />
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            {link.is_active ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
            {link.is_active ? "Visible" : "Hidden"}
          </span>
        </div>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
              <Trash2 className="mr-1.5 h-3.5 w-3.5" /> Delete
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this link?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently remove the link and its click history.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={props.onDelete}>Delete</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </Card>
  );
}

/* ---------------- Analytics ---------------- */
const PIE_COLORS = ["#8b5cf6", "#6366f1", "#06b6d4", "#10b981", "#f59e0b", "#ef4444", "#ec4899", "#64748b"];

function Analytics({ links, clicks }: { links: LinkRow[]; clicks: ClickRow[] }) {
  const byLink = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of clicks) map.set(c.link_id, (map.get(c.link_id) ?? 0) + 1);
    return map;
  }, [clicks]);

  const totals = useMemo(() => {
    const now = Date.now();
    const day = 24 * 60 * 60 * 1000;
    const last24h = clicks.filter((c) => now - new Date(c.clicked_at).getTime() < day).length;
    const last7 = clicks.filter((c) => now - new Date(c.clicked_at).getTime() < 7 * day).length;
    const last30 = clicks.length;
    return { last24h, last7, last30 };
  }, [clicks]);

  const daily = useMemo(() => {
    const days: { day: string; label: string; count: number }[] = [];
    const now = new Date();
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      days.push({ day: key, label: key.slice(5), count: 0 });
    }
    const idx = new Map(days.map((d, i) => [d.day, i]));
    for (const c of clicks) {
      const k = c.clicked_at.slice(0, 10);
      const i = idx.get(k);
      if (i !== undefined) days[i].count++;
    }
    return days;
  }, [clicks]);

  const deviceData = useMemo(() => groupBy(clicks, (c) => c.device || "unknown"), [clicks]);
  const browserData = useMemo(() => groupBy(clicks, (c) => c.browser || "unknown"), [clicks]);
  const countryData = useMemo(() => {
    const list = groupBy(clicks, (c) => c.country || "Unknown");
    return list.slice(0, 8);
  }, [clicks]);

  const sorted = [...links].sort((a, b) => (byLink.get(b.id) ?? 0) - (byLink.get(a.id) ?? 0));
  const topMax = Math.max(1, ...links.map((l) => byLink.get(l.id) ?? 0));

  return (
    <div className="space-y-5">
      <div className="grid gap-3 grid-cols-2 xl:grid-cols-4">
        <StatCard label="Last 24h" value={totals.last24h} />
        <StatCard label="Last 7 days" value={totals.last7} />
        <StatCard label="Last 30 days" value={totals.last30} />
        <StatCard label="Active links" value={links.filter((l) => l.is_active).length} />
      </div>

      <Card className="p-5">
        <div className="mb-4 flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-muted-foreground" />
          <h3 className="text-sm font-semibold">Clicks · last 30 days</h3>
        </div>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={daily} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.55} />
                  <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="hsl(var(--border))" strokeOpacity={0.2} vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 10 }} interval={4} stroke="hsl(var(--muted-foreground))" />
              <YAxis tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" allowDecimals={false} />
              <Tooltip
                contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }}
                labelStyle={{ color: "var(--foreground)" }}
              />
              <Area type="monotone" dataKey="count" stroke="#8b5cf6" strokeWidth={2} fill="url(#g1)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-5">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
            <Smartphone className="h-4 w-4 text-muted-foreground" /> Devices
          </h3>
          <DonutChart data={deviceData} iconFor={(k) => {
            const normalized = k.toLowerCase();
            if (normalized === "mobile") return <Smartphone className="h-3 w-3" />;
            if (normalized === "tablet") return <Tablet className="h-3 w-3" />;
            if (normalized === "desktop") return <Monitor className="h-3 w-3" />;
            return <Monitor className="h-3 w-3" />;
          }} />
        </Card>

        <Card className="p-5">
          <h3 className="mb-3 text-sm font-semibold">Browsers</h3>
          <DonutChart data={browserData} />
        </Card>
      </div>

      <Card className="p-5">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
          <Globe2 className="h-4 w-4 text-muted-foreground" /> Top countries
        </h3>
        {countryData.length === 0 ? (
          <p className="text-sm text-muted-foreground">No data yet.</p>
        ) : (
          <div className="space-y-2.5">
            {countryData.map((c, i) => {
              const max = countryData[0].value;
              return (
                <div key={c.name} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{c.name}</span>
                    <span className="tabular-nums text-muted-foreground">{c.value}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full" style={{ width: `${(c.value / max) * 100}%`, background: PIE_COLORS[i % PIE_COLORS.length] }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <Card className="p-5">
        <h3 className="mb-4 text-sm font-semibold">Top performing links</h3>
        {links.length === 0 && <p className="text-sm text-muted-foreground">No links yet.</p>}
        <div className="space-y-3">
          {sorted.map((l, i) => {
            const Icon = getIcon(l.icon);
            const count = byLink.get(l.id) ?? 0;
            return (
              <div key={l.id} className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <span className="w-4 text-xs font-semibold text-muted-foreground tabular-nums">#{i + 1}</span>
                  <span className="flex h-7 w-7 items-center justify-center rounded-md text-white"
                        style={{ background: l.icon_bg || GRADIENT_PRESETS[0].value }}>
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <span className="flex-1 truncate text-sm font-medium">{l.label}</span>
                  {!l.is_active && <Badge variant="secondary" className="text-[10px]">Hidden</Badge>}
                  <span className="text-sm tabular-nums text-muted-foreground">{count}</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                  <div className="h-full bg-gradient-primary transition-all"
                       style={{ width: `${(count / topMax) * 100}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

function groupBy(clicks: ClickRow[], key: (c: ClickRow) => string) {
  const m = new Map<string, number>();
  for (const c of clicks) {
    const k = key(c);
    m.set(k, (m.get(k) ?? 0) + 1);
  }
  return Array.from(m, ([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
}

function DonutChart({
  data, iconFor,
}: { data: { name: string; value: number }[]; iconFor?: (k: string) => React.ReactNode }) {
  if (data.length === 0) return <p className="text-sm text-muted-foreground">No data yet.</p>;
  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-3">
      <div className="h-28 w-28 shrink-0 sm:h-32 sm:w-32">
        <ResponsiveContainer>
          <PieChart>
            <Pie data={data} dataKey="value" innerRadius={28} outerRadius={52} paddingAngle={2} stroke="none">
              {data.map((_, i) => (
                <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="w-full flex-1 space-y-1.5 text-xs">
        {data.map((d, i) => (
          <li key={d.name} className="flex items-center gap-2">
            <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
            {iconFor?.(d.name)}
            <span className="flex-1 truncate capitalize">{d.name}</span>
            <span className="tabular-nums text-muted-foreground">{d.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <Card className="p-5">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1 text-3xl font-bold tracking-tight tabular-nums">{value}</p>
    </Card>
  );
}
