import {
  Globe, Music2, Mail, ShoppingBag, ShoppingCart,
  MessageCircle, CalendarDays, Sparkles, Link as LinkIcon,
  Linkedin, Figma, Camera,
  BookOpen, FileText, Briefcase, Heart, Star, Coffee, Zap, Gift,
  Headphones, Mic, Video, CreditCard, DollarSign,
  type LucideIcon,
} from "lucide-react";
import {
  InstagramIcon,
  TikTokIcon,
  FiverrIcon,
  UpworkIcon,
  FacebookIcon,
  XIcon,
  BehanceIcon,
  DribbbleIcon,
  PinterestIcon,
  MessengerIcon,
  WhatsAppIcon,
  YouTubeIcon,
  TelegramIcon,
  SnapchatIcon,
  RedditIcon,
  FlickrIcon,
  TwitchIcon,
  GitHubIcon,
  SpotifyIcon,
  DiscordIcon,
  ThreadsIcon,
  GmailIcon,
} from "@/components/brand-icons";

export * from "@/components/brand-icons";

export const ICONS: Record<string, LucideIcon | React.ComponentType<any>> = {
  globe: Globe, link: LinkIcon, store: ShoppingBag, cart: ShoppingCart,
  youtube: YouTubeIcon, spotify: SpotifyIcon, music: Music2, mail: Mail,
  gmail: GmailIcon,
  instagram: InstagramIcon, twitter: XIcon, x: XIcon,
  github: GitHubIcon, linkedin: Linkedin,
  twitch: TwitchIcon, facebook: FacebookIcon, figma: Figma, dribbble: DribbbleIcon,
  behance: BehanceIcon, pinterest: PinterestIcon, messenger: MessengerIcon,
  snapchat: SnapchatIcon, reddit: RedditIcon, flickr: FlickrIcon,
  discord: DiscordIcon, threads: ThreadsIcon,
  whatsapp: WhatsAppIcon, telegram: TelegramIcon, calendar: CalendarDays,
  sparkles: Sparkles, camera: Camera, book: BookOpen, file: FileText,
  briefcase: Briefcase, heart: Heart, star: Star, coffee: Coffee,
  zap: Zap, gift: Gift, headphones: Headphones, mic: Mic, video: Video,
  card: CreditCard, dollar: DollarSign, chat: MessageCircle,
  tiktok: TikTokIcon,
  fiverr: FiverrIcon,
  upwork: UpworkIcon,
};

export const ICON_KEYS = Object.keys(ICONS);

export function getIcon(name?: string | null): React.ComponentType<any> {
  if (!name) return LinkIcon;
  return (ICONS as Record<string, React.ComponentType<any>>)[name] ?? LinkIcon;
}

export const GRADIENT_PRESETS: { label: string; value: string }[] = [
  { label: "Violet",  value: "linear-gradient(135deg, oklch(0.65 0.22 290), oklch(0.6 0.22 260))" },
  { label: "Rose",    value: "linear-gradient(135deg, oklch(0.7 0.2 350), oklch(0.6 0.22 20))" },
  { label: "Red",     value: "linear-gradient(135deg, oklch(0.65 0.25 25), oklch(0.55 0.22 15))" },
  { label: "Green",   value: "linear-gradient(135deg, oklch(0.7 0.22 145), oklch(0.55 0.2 155))" },
  { label: "Sunset",  value: "linear-gradient(135deg, oklch(0.7 0.22 30), oklch(0.6 0.24 340))" },
  { label: "Amber",   value: "linear-gradient(135deg, oklch(0.72 0.18 60), oklch(0.62 0.2 35))" },
  { label: "Mint",    value: "linear-gradient(135deg, oklch(0.72 0.18 150), oklch(0.55 0.18 145))" },
  { label: "Ink",     value: "linear-gradient(135deg, oklch(0.55 0.05 270), oklch(0.3 0.04 270))" },
  { label: "Ocean",   value: "linear-gradient(135deg, oklch(0.7 0.18 220), oklch(0.55 0.2 240))" },
  { label: "Gold",    value: "linear-gradient(135deg, oklch(0.78 0.15 85), oklch(0.6 0.18 60))" },
];
