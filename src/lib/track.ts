import { getVisitorGeo } from "@/lib/geo.functions";
import { UAParser } from "ua-parser-js";

function getDeviceType(ua: string): string {
  const result = UAParser(ua);
  const type = result.device.type;
  if (type === "mobile") return "Mobile";
  if (type === "tablet") return "Tablet";
  if (type === "desktop") return "Desktop";
  // Fallback: try basic regex if ua-parser-js returns something else or undefined
  const isTablet =
    /iPad|Tablet|PlayBook|Silk/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua));
  const isMobile = !isTablet && /Mobi|iPhone|iPod|Android|BlackBerry|IEMobile|Opera Mini/i.test(ua);
  if (isTablet) return "Tablet";
  if (isMobile) return "Mobile";
  if (!type) return "Desktop";
  return "Unknown";
}

function parseUA(ua: string) {
  const device = getDeviceType(ua);

  let os = "Unknown";
  if (/Windows NT/i.test(ua)) os = "Windows";
  else if (/Mac OS X|Macintosh/i.test(ua)) os = "macOS";
  else if (/Android/i.test(ua)) os = "Android";
  else if (/iPhone|iPad|iPod|iOS/i.test(ua)) os = "iOS";
  else if (/Linux/i.test(ua)) os = "Linux";

  let browser = "Unknown";
  if (/Edg\//i.test(ua)) browser = "Edge";
  else if (/OPR\/|Opera/i.test(ua)) browser = "Opera";
  else if (/Chrome\//i.test(ua) && !/Edg\//.test(ua)) browser = "Chrome";
  else if (/Firefox\//i.test(ua)) browser = "Firefox";
  else if (/Safari\//i.test(ua) && !/Chrome\//.test(ua)) browser = "Safari";

  return { device, os, browser };
}

type Geo = { country: string | null; country_code: string | null; city: string | null };
let geoCache: Geo | null = null;
let geoPromise: Promise<Geo> | null = null;

async function getGeo(): Promise<Geo> {
  if (geoCache) return geoCache;
  if (geoPromise) return geoPromise;
  geoPromise = (async (): Promise<Geo> => {
    // 1. Try Cloudflare headers via server function
    try {
      const cf = await getVisitorGeo();
      if (cf?.country_code) {
        geoCache = {
          country: cf.country,
          country_code: cf.country_code,
          city: cf.city,
        };
        return geoCache;
      }
    } catch {
      // fall through to ipapi
    }
    // 2. Fallback: ipapi.co
    try {
      const res = await fetch("https://ipapi.co/json/", { cache: "force-cache" });
      if (!res.ok) throw new Error("geo");
      const j = await res.json();
      geoCache = {
        country: j.country_name ?? null,
        country_code: j.country_code ?? null,
        city: j.city ?? null,
      };
    } catch {
      geoCache = { country: null, country_code: null, city: null };
    }
    return geoCache;
  })();
  return geoPromise;
}

// Warm cache lazily off the critical rendering path so mobile first paint stays instant.
export function warmGeo() {
  if (typeof window === "undefined") return;
  const run = () => {
    void getGeo();
  };
  if (typeof window.requestIdleCallback === "function") {
    window.requestIdleCallback(run, { timeout: 2000 });
  } else {
    window.setTimeout(run, 1200);
  }
}

export async function trackClick(linkId: string) {
  if (typeof window === "undefined") return;
  const ua = navigator.userAgent;
  const { device, os, browser } = parseUA(ua);
  const geo = await Promise.race([
    getGeo(),
    new Promise<Geo>((resolve) =>
      window.setTimeout(() => resolve({ country: null, country_code: null, city: null }), 800),
    ),
  ]);
  try {
    await fetch("/api/public/track-click", {
      method: "POST",
      headers: { "content-type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        linkId,
        referrer: document.referrer || null,
        userAgent: ua,
        device,
        os,
        browser,
        country: geo?.country,
        countryCode: geo?.country_code,
        city: geo?.city,
      }),
    });
  } catch {
    // Analytics must never interrupt navigation or tap-to-copy behavior.
  }
}
