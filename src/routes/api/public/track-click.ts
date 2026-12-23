import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

const clickSchema = z.object({
  linkId: z.string().uuid(),
  referrer: z.string().max(2048).nullable(),
  userAgent: z.string().max(2048),
  device: z.string().max(32),
  os: z.string().max(64),
  browser: z.string().max(64),
  country: z.string().max(128).nullable(),
  countryCode: z.string().max(8).nullable(),
  city: z.string().max(128).nullable(),
});

const RATE_LIMIT_RESPONSE = {
  error: "Too many requests, please try again shortly.",
};

function getClientIp(request: Request): string {
  const directIp =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-nf-client-connection-ip");
  if (directIp?.trim()) return directIp.trim().slice(0, 64);

  const forwardedIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return (forwardedIp || "unknown").slice(0, 64);
}

export const Route = createFileRoute("/api/public/track-click")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const parsed = clickSchema.safeParse(await request.json().catch(() => null));
        if (!parsed.success) {
          return Response.json({ error: "Invalid request." }, { status: 400 });
        }

        const serviceRoleKey = process.env["EXTERNAL_DB_SERVICE_ROLE_KEY"];
        if (!serviceRoleKey) {
          console.error("EXTERNAL_DB_SERVICE_ROLE_KEY is not configured");
          return Response.json({ error: "Unable to record click." }, { status: 500 });
        }

        const supabaseAdmin = createClient(
          "https://bpxdsyfqdbgxpgxflrrf.supabase.co",
          serviceRoleKey,
          {
            auth: { persistSession: false, autoRefreshToken: false },
            global: {
              fetch: (input, init) => {
                const headers = new Headers(init?.headers);
                if (
                  serviceRoleKey.startsWith("sb_") &&
                  headers.get("Authorization") === `Bearer ${serviceRoleKey}`
                ) {
                  headers.delete("Authorization");
                }
                headers.set("apikey", serviceRoleKey);
                return fetch(input, { ...init, headers });
              },
            },
          },
        );
        const click = parsed.data;

        // Only accept clicks for links currently exposed on the public profile.
        const { data: publicProfile, error: profileError } = await supabaseAdmin
          .from("profiles")
          .select("id")
          .order("created_at", { ascending: true })
          .limit(1)
          .maybeSingle();
        if (profileError) {
          console.error("Click tracking profile lookup failed", profileError.message);
          return Response.json({ error: "Unable to record click." }, { status: 500 });
        }
        if (!publicProfile) {
          return Response.json({ error: "Link not found." }, { status: 404 });
        }

        const { data: publicLink, error: linkError } = await supabaseAdmin
          .from("links")
          .select("id")
          .eq("id", click.linkId)
          .eq("user_id", publicProfile.id)
          .eq("is_active", true)
          .maybeSingle();
        if (linkError) {
          console.error("Click tracking link lookup failed", linkError.message);
          return Response.json({ error: "Unable to record click." }, { status: 500 });
        }
        if (!publicLink) {
          return Response.json({ error: "Link not found." }, { status: 404 });
        }

        const { data: accepted, error } = await supabaseAdmin.rpc(
          "record_rate_limited_link_click",
          {
            _ip_address: getClientIp(request),
            _endpoint_name: "link_clicks",
            _link_id: click.linkId,
            _referrer: click.referrer,
            _user_agent: click.userAgent,
            _device: click.device,
            _os: click.os,
            _browser: click.browser,
            _country: click.country,
            _country_code: click.countryCode,
            _city: click.city,
          },
        );

        if (error) {
          // Fallback when rate-limits.sql has not been applied yet
          const missingFn =
            error.code === "PGRST202" || /could not find the function/i.test(error.message);
          if (missingFn) {
            const { error: insertError } = await supabaseAdmin.from("link_clicks").insert({
              link_id: click.linkId,
              referrer: click.referrer,
              user_agent: click.userAgent,
              device: click.device,
              os: click.os,
              browser: click.browser,
              country: click.country,
              country_code: click.countryCode,
              city: click.city,
            });
            if (!insertError) return Response.json({ ok: true }, { status: 201 });
            if (insertError.code === "23503") {
              return Response.json({ error: "Link not found." }, { status: 404 });
            }
            console.error("Click tracking fallback failed", insertError.message);
          } else {
            console.error("Click tracking failed", error.message);
          }
          return Response.json({ error: "Unable to record click." }, { status: 500 });
        }
        if (accepted !== true) {
          if (accepted === null) {
            return Response.json({ error: "Link not found." }, { status: 404 });
          }
          return Response.json(RATE_LIMIT_RESPONSE, { status: 429 });
        }
        return Response.json({ ok: true }, { status: 201 });
      },
    },
  },
});