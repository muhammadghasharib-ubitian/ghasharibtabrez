# Deploying to Netlify

This project is a **TanStack Start v1** app (React 19 + Vite 7 + Tailwind v4) with SSR.
The production build is produced by Nitro, which emits:

- `dist/` — static client assets (publish directory)
- `.netlify/functions-internal/server/` — the SSR server function (Netlify picks this up automatically)

## Steps

1. Push the repository to GitHub.
2. In Netlify: **Add new site → Import an existing project** → pick the repo.
3. Netlify reads `netlify.toml`, so build settings are already correct:
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Node version: 22
4. Deploy.

## Environment variables

The Supabase URL and publishable key are compiled into `src/integrations/supabase/client.ts`
(both are public values, safe to commit) for browser reads and authentication.

Click-tracking rate limiting requires this server-only Netlify environment variable:

- `EXTERNAL_DB_SERVICE_ROLE_KEY` — the project's `service_role` key from
  Supabase → Project Settings → API. Never prefix it with `VITE_` or expose it
  to browser code.

If you later move them to env vars, add them in Netlify → Site settings → Environment
variables using the `VITE_` prefix (e.g. `VITE_SUPABASE_URL`,
`VITE_SUPABASE_PUBLISHABLE_KEY`) and read them with `import.meta.env`.

## Supabase configuration

In your Supabase dashboard → Authentication → URL Configuration, add your Netlify
domain (e.g. `https://your-site.netlify.app`) to **Site URL** and **Redirect URLs**
so admin login and password reset work on the deployed site.

Run `rate-limits.sql` once in the Supabase SQL Editor before deploying the
rate-limited click endpoint.

## Notes

- `NITRO_PRESET=netlify` in `netlify.toml` selects the Netlify build target. To deploy
  elsewhere (Vercel, Node, Cloudflare), set `NITRO_PRESET` to that preset instead —
  `vite.config.ts` honours the env var.
- Visitor geo analytics read Cloudflare headers first and Netlify's `x-nf-geo` header
  next, falling back to `ipapi.co` client-side — so country/city tracking keeps working
  on Netlify.
