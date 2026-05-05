# Acacia Abroad — Kenya voluntourism

React + TypeScript + Vite frontend with Supabase data and Vercel serverless APIs (Stripe, PayPal, email).

## Prerequisites

- Node.js 22 (matches CI and recommended Vercel runtime)
- npm
- [Supabase CLI](https://supabase.com/docs/guides/cli) for local database (`npm run supabase:start`)

## Local development

```bash
npm ci
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

Copy `.env.example` to `.env.local` and fill in values. After local Supabase is running:

```bash
npm run env:sync-supabase
```

Optional Docker (Vite dev server):

```bash
docker compose up --build
```

## Scripts

| Script | Purpose |
|--------|---------|
| `npm run dev` | Vite dev server |
| `npm run build` | Production build (`dist/`) |
| `npm run preview` | Serve `dist/` locally |
| `npm run lint` | ESLint |
| `npm run supabase:start` / `stop` / `status` | Local Supabase |
| `npm run env:sync-supabase` | Sync CLI env into `.env.local` |
| `npm run programs:download-images` | Mirror remote program images into `public/images/programs/` |
| `npm run programs:download-images:db` | Same + optional DB URL rewrite (needs service role; see script header) |

## Supabase: hosted project & migrations

To apply the SQL in `supabase/migrations/` to a **cloud** project:

```bash
npx supabase login
npx supabase link --project-ref <your-project-ref> -p "<database-password>"
npx supabase db push
```

The CLI stores link metadata under `supabase/.temp/` (gitignored). In the Supabase dashboard, **Project Settings → API**: use the **publishable** key for `VITE_SUPABASE_ANON_KEY` and the **secret** key for `SUPABASE_SECRET_KEY` (or the legacy `service_role` JWT as `SUPABASE_SERVICE_ROLE_KEY`) in server/Vercel env only — never commit secrets.

For day-to-day local dev against **local** Docker Supabase, keep using `npm run supabase:start` and `npm run env:sync-supabase` instead.

Content go-live checklist: see `docs/content-launch.md` for production data population, media strategy, and smoke tests.

### Staff admin (`/admin`)

For **production**, turn off self-service signups in the Supabase dashboard (**Authentication** → providers / **Sign up** settings): use **disable public signups**, invite-only, or equivalent so random visitors cannot register via the Auth API. Authorize staff with SQL (e.g. `update public.profiles set is_admin = true where email = 'you@example.com';`) after their user row exists. The `/admin/login` UI hides **Create account** in production builds (`npm run build` / Vercel); local `npm run dev` still shows it so you can bootstrap your first user against local Supabase.

## Environment variables

Authoritative template: **`.env.example`**.

- **`VITE_*`** — embedded in the client bundle. Never put secrets here.
- **Server-only** — set in Vercel for Production and Preview; used by `api/*` routes only.

Key public variables:

| Variable | Role |
|----------|------|
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase **publishable** or legacy anon JWT (public) |
| `VITE_PUBLIC_SITE_URL` | Canonical site URL (no trailing slash), e.g. `https://www.example.com` |
| `VITE_API_BASE_URL` | Usually **empty** on Vercel so the app calls same-origin `/api/...` |
| `VITE_SENTRY_DSN` | Optional client error reporting |
| `VITE_SENTRY_ENVIRONMENT` / `VITE_SENTRY_RELEASE` | Optional Sentry overrides; environment defaults from `VERCEL_ENV` (injected at build) then `MODE`. Release defaults to `VERCEL_GIT_COMMIT_SHA` via `vite.config.ts` or set `VITE_SENTRY_RELEASE` manually. |
| `VITE_SENTRY_TRACES_SAMPLE_RATE` | Optional `0`–`1`; default **0** in dev, **0.1** in production builds (raise briefly only when debugging). |
| `VITE_GA4_MEASUREMENT_ID` | Optional GA4 (loads only after cookie consent) |
| `VITE_PAYPAL_CLIENT_ID` | Optional PayPal Smart Buttons on `/donate` |
| `VITE_DONATE_URL` | Optional external donate URL (e.g. Stripe Payment Link) |

Key server variables (Vercel → Settings → Environment Variables):

| Variable | Role |
|----------|------|
| `STRIPE_SECRET_KEY` | Stripe API |
| `STRIPE_WEBHOOK_SECRET` | Verify Stripe webhooks |
| `SUPABASE_URL` | Same project as `VITE_SUPABASE_URL` |
| `SUPABASE_SECRET_KEY` or `SUPABASE_SERVICE_ROLE_KEY` | Server-only Supabase key (dashboard **secret** / `service_role`) |
| `SUPABASE_ANON_KEY` (optional) | Server-only duplicate of **anon** or **publishable** key for routes that only need RLS-scoped reads (see sitemap below). `VITE_SUPABASE_ANON_KEY` is **not** visible to `api/*` on Vercel unless you set this. |
| `PUBLIC_SITE_URL` | Same idea as `VITE_PUBLIC_SITE_URL` for server redirects/email |
| `ALLOWED_ORIGINS` | Comma-separated exact `Origin` values allowed for **cross-origin** browser calls to `api/*` (canonical + `www`/apex if they are separate origins, Vercel Preview URLs, etc.). Production builds do not fall back to `*` or `VERCEL_URL` when this is unset—configure every origin you need. Same single-host Vercel deploys are often same-origin and may not need CORS. |
| `PAYPAL_CLIENT_ID` / `PAYPAL_CLIENT_SECRET` | PayPal REST (donations / applications) |
| `RESEND_API_KEY` / `RESEND_FROM` | Transactional email |
| `PAYMENT_RATE_LIMIT_PER_WINDOW` / `PAYMENT_RATE_LIMIT_WINDOW_SEC` | Optional tuning for Supabase-backed payment throttling (`api/lib/rateLimit.ts` + migration `017`). Defaults: **20** requests per **60** seconds per IP, per route. |

**`/api/sitemap.xml`:** Needs `SUPABASE_URL` plus **one** server key, in order of use: `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_SECRET_KEY`, or `SUPABASE_ANON_KEY`. If none are set, the sitemap still returns static URLs only (no program/blog slugs from the database). Prefer `SUPABASE_SECRET_KEY` or `SUPABASE_SERVICE_ROLE_KEY` if you already set them for webhooks; otherwise set `SUPABASE_ANON_KEY` to the same value as `VITE_SUPABASE_ANON_KEY` for read-only published rows under RLS.

**`public/robots.txt`:** Before launch, replace `YOUR_PRODUCTION_DOMAIN` in that file with your real hostname so `Sitemap:` points to `https://<your-domain>/api/sitemap.xml` (Vercel serves `/api/*` on the same host as the static app). A dynamic `robots.txt` route is optional if you need per-environment URLs without editing the file.

## Security (abuse protection)

- **Application rate limits:** Payment endpoints (`/api/create-checkout-session`, `/api/create-donation-checkout`, PayPal create/capture routes) call **`assertWithinPaymentLimit`** (`api/lib/rateLimit.ts`) using a **Supabase-backed counter RPC** (`consume_payment_rate_limit`) from migration `017_payment_rate_limit.sql`. Excess traffic gets **HTTP 429** and a **`Retry-After`** header. If Supabase admin env is missing, POSTs are still allowed and a one-time warning is logged.
- **Edge / platform:** In Vercel, consider **Firewall**, **bot protection**, or WAF rules for `/api/create-*` and `/api/capture-*` (e.g. challenge or block suspicious high-frequency POSTs) in addition to app-level limits.

## Deploy on Vercel

This repo targets **Vercel**: static Vite app + Node serverless functions under `api/`.

### 1. Create the project

Import the Git repository in Vercel. Defaults:

- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Install command:** `npm ci`

Use **Node.js 22** in Project Settings → General if not inferred.

### 2. Environment variables

Add every variable from `.env.example` that your deployment uses:

- Set **`ALLOWED_ORIGINS`** when the browser calls `/api/*` from an **origin that differs** from the API (e.g. `www` vs apex if not redirected to a single host, local Vite against a remote API, or a Vercel Preview URL that is not the same origin as your API host). Use a comma-separated list of exact `Origin` values (e.g. `https://yourdomain.com,https://www.yourdomain.com`, plus preview URLs as needed). **Typical Vercel production** serves the SPA and `/api` on one canonical host (same-origin), so CORS does not apply; you should still set `ALLOWED_ORIGINS` if you use multiple hostnames or previews that hit the API cross-origin. With an empty allow-list in production, we never emit `Access-Control-Allow-Origin: *` or other loose fallbacks.
- Set **`VITE_PUBLIC_SITE_URL`** and **`PUBLIC_SITE_URL`** to your production URL (e.g. `https://yourdomain.com`).
- For Preview deployments, you can use the Vercel preview URL for testing, or duplicate Production env and point staging keys at Stripe/PayPal **test** mode and a staging Supabase project.

Never commit production secrets; configure them only in the Vercel dashboard.

### 3. Custom domain

Attach your domain in Vercel, enable HTTPS, then update:

- `VITE_PUBLIC_SITE_URL`
- `PUBLIC_SITE_URL`
- `ALLOWED_ORIGINS` (include `https://yourdomain.com`)

Redeploy after changing env vars.

### 4. Stripe webhook

In [Stripe Dashboard → Webhooks](https://dashboard.stripe.com/webhooks), add an endpoint:

| Field | Value |
|-------|--------|
| URL | `https://yourdomain.com/api/webhooks/stripe` |
| Signing secret | Paste into **`STRIPE_WEBHOOK_SECRET`** in Vercel |

Subscribe to the events your handler expects (e.g. `checkout.session.completed`). Use a **test** webhook for Preview if you use test keys there.

### 5. PayPal

Configure app return/cancel URLs in the [PayPal Developer](https://developer.paypal.com/) app settings to match your deployed routes (same paths as local, but production origin).

### 6. Supabase

- Apply database migrations to your hosted project (same flow as local `supabase/migrations`).
- In Supabase Auth settings, add your production URL (and preview URLs if you use auth on previews).
- **`SUPABASE_SERVICE_ROLE_KEY`** belongs only in Vercel server env, not in `VITE_*`.

### 7. Smoke checks after deploy

- Open `/` and a few content routes.
- Call **`/api/health`** — shallow liveness.
- Optional deep probe: **`/api/health?deep=1`** checks Supabase reachability and returns `503` when unavailable/misconfigured.
- Open **`/api/sitemap.xml`** if you rely on SEO sitemap.
- Test donations/checkout with **test** keys on a Preview deployment before switching Production payment keys.

## HTTP API routes (Vercel)

Routes map from `api/**/*.ts` (see [Vercel Node.js functions](https://vercel.com/docs/functions/serverless-functions/runtimes/node-js)):

| URL | Purpose |
|-----|---------|
| `/api/health` | Health check (shallow; `?deep=1` performs Supabase probe) |
| `/api/sitemap.xml` | Dynamic sitemap |
| `/api/webhooks/stripe` | Stripe webhook |
| `/api/create-checkout-session` | Stripe Checkout (applications) |
| `/api/create-donation-checkout` | Stripe Checkout (donations) |
| `/api/create-paypal-donation-order` | PayPal order create (donations) |
| `/api/capture-paypal-donation-order` | PayPal capture (donations) |
| `/api/create-paypal-application-order` | PayPal order create (applications) |
| `/api/capture-paypal-application-order` | PayPal capture (applications) |

SPA routing is handled by `vercel.json` (everything except `/api/*` serves the React app).

Deep health checks hit the database, so avoid running `?deep=1` at high frequency from public monitors; use shallow checks for frequent uptime pings and reserve deep checks for internal diagnostics.

## CI

GitHub Actions (`.github/workflows/ci.yml`) runs `npm ci`, `npm run lint`, `npm run build`, and Lighthouse CI against `vite preview`.

## License

Private / all rights reserved unless otherwise stated.
