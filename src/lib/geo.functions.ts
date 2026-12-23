import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";

// ISO country code -> name (common subset; falls back to code itself)
const COUNTRY_NAMES: Record<string, string> = {
  US: "United States", GB: "United Kingdom", CA: "Canada", AU: "Australia",
  DE: "Germany", FR: "France", IT: "Italy", ES: "Spain", NL: "Netherlands",
  SE: "Sweden", NO: "Norway", DK: "Denmark", FI: "Finland", PL: "Poland",
  IE: "Ireland", PT: "Portugal", BE: "Belgium", CH: "Switzerland", AT: "Austria",
  CZ: "Czechia", GR: "Greece", RO: "Romania", HU: "Hungary", UA: "Ukraine",
  RU: "Russia", TR: "Turkey", IN: "India", PK: "Pakistan", BD: "Bangladesh",
  CN: "China", JP: "Japan", KR: "South Korea", TW: "Taiwan", HK: "Hong Kong",
  SG: "Singapore", MY: "Malaysia", ID: "Indonesia", PH: "Philippines",
  TH: "Thailand", VN: "Vietnam", AE: "United Arab Emirates", SA: "Saudi Arabia",
  IL: "Israel", EG: "Egypt", ZA: "South Africa", NG: "Nigeria", KE: "Kenya",
  MA: "Morocco", BR: "Brazil", MX: "Mexico", AR: "Argentina", CL: "Chile",
  CO: "Colombia", PE: "Peru", VE: "Venezuela", NZ: "New Zealand",
};

// Netlify exposes geo as a base64-encoded JSON blob in `x-nf-geo`.
function netlifyGeo(): { code: string | null; city: string | null } {
  const raw = getRequestHeader("x-nf-geo");
  if (!raw) return { code: null, city: null };
  try {
    const json = JSON.parse(
      typeof atob === "function" ? atob(raw) : Buffer.from(raw, "base64").toString("utf8"),
    );
    return { code: json?.country?.code ?? null, city: json?.city ?? null };
  } catch {
    return { code: null, city: null };
  }
}

export const getVisitorGeo = createServerFn({ method: "GET" }).handler(async () => {
  const nf = netlifyGeo();
  const code =
    getRequestHeader("cf-ipcountry") ||
    getRequestHeader("CF-IPCountry") ||
    nf.code ||
    getRequestHeader("x-country") ||
    null;
  const city = getRequestHeader("cf-ipcity") || nf.city || null;
  if (code && code !== "XX" && code !== "T1") {
    return {
      country_code: code,
      country: COUNTRY_NAMES[code] ?? code,
      city: city,
    };
  }
  return { country_code: null, country: null, city: null };
});
