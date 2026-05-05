# Production implementation prompts

Use these as **standalone instructions** for an engineer or coding agent. Each section is self-contained: context, scope, files, steps, and acceptance criteria.

---

## 1. Harden CORS and document `ALLOWED_ORIGINS`

**Context:** `api/lib/cors.ts` builds an allow-list from `ALLOWED_ORIGINS`. When it is empty or misconfigured, the fallback can be overly permissive for production.

**Goal:** Make production behavior predictable and safe: never use `*` when `NODE_ENV` or `VERCEL` indicates production unless explicitly documented as dev-only; prefer strict allow-list.

**Scope:**

- `api/lib/cors.ts`
- `.env.example` (comments)
- `README.md` (Vercel env table)

**Prompt (copy-paste):**

> Refactor `api/lib/cors.ts` for production safety. Requirements:
>
> 1. Parse `ALLOWED_ORIGINS` as a comma-separated list of exact origins (trim, no empty entries).
> 2. If the request includes an `Origin` header, set `Access-Control-Allow-Origin` only when that origin is in the allow-list OR matches an explicit dev exception (`http://localhost:5173` and optionally `http://127.0.0.1:5173` when not in production).
> 3. In production (`process.env.VERCEL_ENV === 'production'` or `NODE_ENV === 'production'`), if `ALLOWED_ORIGINS` is empty, do **not** fall back to `*` or arbitrary first entry for credentialed browser calls; respond without widening CORS beyond the allow-list (document the behavior in a short comment in the file).
> 4. Keep `OPTIONS` preflight behavior working for allowed origins.
> 5. Update `.env.example` with an example: `ALLOWED_ORIGINS=https://www.example.com,https://example.com` and a note that Preview deployments may need their `https://*.vercel.app` origins added if the browser calls the API from a different origin than the deployment URL.
> 6. Update `README.md` Vercel section to state that **`ALLOWED_ORIGINS` is required in production** and must include the canonical site origin(s).

**Acceptance criteria:**

- [ ] Production with empty `ALLOWED_ORIGINS` does not silently allow all origins.
- [ ] Local dev still works with `http://localhost:5173`.
- [ ] All API handlers that call `setCorsHeaders` still compile and behave correctly.

---

## 2. Sitemap server env: document and align with `.env.example`

**Context:** `api/sitemap.xml.ts` uses `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY`. `SUPABASE_ANON_KEY` is not in `.env.example`, so deployments may omit a server key and get a static-only sitemap.

**Goal:** One clear pattern for Vercel: either service role **or** anon key on the server for read-only published rows; document both.

**Scope:**

- `.env.example`
- `README.md`
- Optionally `api/sitemap.xml.ts` (only if you want to also accept `SUPABASE_SECRET_KEY` pattern or duplicate publishable key name—prefer documenting anon/publishable server copy)

**Prompt (copy-paste):**

> Ensure the sitemap handler can be configured without guesswork.
>
> 1. Add to `.env.example` an optional line: `SUPABASE_ANON_KEY=` with a comment: “Server-only copy of the anon JWT **or** use publishable key if your Supabase project accepts it for PostgREST from this client; simplest is to duplicate Dashboard **anon legacy JWT** here for server routes that only need RLS-scoped reads.” Clarify that **`VITE_SUPABASE_ANON_KEY` is not available to `api/*` on Vercel** unless duplicated under a server var name.
> 2. In `README.md` under environment variables, add a row: sitemap (and any server route using `createClient` with a non-service key) needs **`SUPABASE_ANON_KEY`** on the server **or** use **`SUPABASE_SERVICE_ROLE_KEY` / `SUPABASE_SECRET_KEY`** for admin-level reads.
> 3. Verify `api/sitemap.xml.ts` documents in a file-top comment which env vars are read and in what order of preference.

**Acceptance criteria:**

- [ ] New deployer can copy `.env.example` and know exactly what to set for a dynamic sitemap.
- [ ] No secrets committed; only placeholders and explanations.

---

## 3. `public/robots.txt` and sitemap discovery

**Context:** There is no `robots.txt`; crawlers may not discover `/api/sitemap.xml`.

**Goal:** Serve a static `robots.txt` from Vite `public/` with `Sitemap:` pointing to the absolute sitemap URL pattern.

**Scope:**

- `public/robots.txt` (new)
- `README.md` (one line: replace domain)

**Prompt (copy-paste):**

> Add `public/robots.txt` for production SEO.
>
> 1. Create `public/robots.txt` with:
>    - `User-agent: *`
>    - `Allow: /`
>    - `Sitemap: https://YOUR_PRODUCTION_DOMAIN/api/sitemap.xml`
> 2. Add a comment at the top of the file (optional) or a note in README: replace `YOUR_PRODUCTION_DOMAIN` with the real host; for multi-domain setups, document which is canonical (match `VITE_PUBLIC_SITE_URL`).
> 3. Do not hardcode secrets. If you prefer a dynamic robots route later, note it in README as optional—default is static file for simplicity.

**Acceptance criteria:**

- [ ] `npm run build` includes `robots.txt` in `dist/`.
- [ ] Sitemap URL matches how Vercel serves `/api/sitemap.xml`.

---

## 4. Root React error boundary + optional Sentry capture

**Context:** `RouteError` handles router errors, not render errors. Uncaught component errors can white-screen the app.

**Goal:** Wrap the app (or `RouterProvider`) in an error boundary that shows a friendly fallback and reports to Sentry when `VITE_SENTRY_DSN` is set.

**Scope:**

- New component e.g. `src/components/AppErrorBoundary.tsx`
- `src/main.tsx`

**Prompt (copy-paste):**

> Add a root-level React error boundary.
>
> 1. Create `AppErrorBoundary` as a class component or use `react-error-boundary` only if you add the dependency—**prefer no new dependency**: use a small class component with `getDerivedStateFromError` and `componentDidCatch`.
> 2. In `componentDidCatch`, if `import.meta.env.VITE_SENTRY_DSN` is set, call `Sentry.captureException(error)` (import `@sentry/react`—already in project).
> 3. Render a minimal UI: site name, short message, link to home, optional “reload” button. Reuse existing layout classes if possible (`layout-container`, `page`) for visual consistency.
> 4. Wrap the contents inside `HelmetProvider` in `main.tsx` so the boundary catches errors from `RouterProvider` and route components. Do not break `StrictMode`.
> 5. Ensure the error UI does not assume router context exists (no `useNavigate` inside boundary fallback unless wrapped in `RouterProvider`—if tricky, use `window.location.href = '/'` for a home link).

**Acceptance criteria:**

- [ ] Throwing an error in a child component shows the fallback, not a blank page.
- [ ] Sentry receives the error in production when DSN is configured.

---

## 5. Sentry: environment, release, and sampling

**Context:** `Sentry.init` in `src/main.tsx` only sets `dsn` and `tracesSampleRate`.

**Goal:** Tie errors to Vercel deployments and separate preview from production.

**Scope:**

- `src/main.tsx`
- `src/vite-env.d.ts` (optional: `VITE_SENTRY_ENVIRONMENT`, `VITE_VERCEL_GIT_COMMIT_SHA` are not automatic in Vite—use `import.meta.env` injected by Vercel if configured)

**Prompt (copy-paste):**

> Improve Sentry configuration for Vercel.
>
> 1. Set `environment` from `import.meta.env.MODE` and/or `import.meta.env.VITE_SENTRY_ENVIRONMENT` with sensible defaults (`production` vs `development`).
> 2. Set `release` when available: Vercel exposes `VERCEL_GIT_COMMIT_SHA` at **build time** for client bundles only if prefixed with `VITE_` or injected via `define` in `vite.config.ts`. Implement **one** clear approach:
>    - Either add `define: { 'import.meta.env.VITE_APP_RELEASE': JSON.stringify(process.env.VERCEL_GIT_COMMIT_SHA || '') }` in `vite.config.ts` for production builds, **or** document setting `VITE_SENTRY_RELEASE` in Vercel env.
> 3. Keep `tracesSampleRate` low in production (e.g. 0.1) and document raising it temporarily for debugging.
> 4. Add `beforeSend` or ignore rules only if needed for noise (optional).

**Acceptance criteria:**

- [ ] Sentry events show correct environment for prod vs preview (if distinct vars are set).
- [ ] Release field populated on at least production builds.

---

## 6. Lock down admin signup in production

**Context:** `AdminLoginPage` allows `signUp` from the UI (“Create account”), which invites spam signups.

**Goal:** In production, only password login; signup hidden or gated. Authoritative control via Supabase Auth settings + UI.

**Scope:**

- `src/pages/admin/AdminLoginPage.tsx`
- `README.md` (operational note: disable public signups in Supabase)

**Prompt (copy-paste):**

> Reduce abuse of `/admin/login` signups.
>
> 1. When `import.meta.env.PROD` is true, **hide** the “Create account” button and any `signUp` path; show a short message: “New staff accounts are created by an administrator.”
> 2. In development, keep the current signup helper for local testing **or** gate it behind `import.meta.env.DEV`.
> 3. Document in README: In Supabase Dashboard → Authentication → Providers / Settings, **disable public signups** for production projects (or use invite-only), and rely on SQL `is_admin` grant for authorized emails.
> 4. Do not remove `signInWithPassword`.

**Acceptance criteria:**

- [ ] Production build UI does not expose self-service signup.
- [ ] Local dev workflow still documented for first-time admin creation.

---

## 7. Rate limiting or abuse protection for payment-related APIs

**Context:** `api/create-checkout-session.ts`, `api/create-donation-checkout.ts`, and PayPal create/capture routes accept POSTs without application-level throttling.

**Goal:** Document and implement **one** layer: Vercel Firewall / WAF rules **or** lightweight rate limit (e.g. token bucket per IP using Vercel KV / Upstash) **or** explicit note + Edge middleware.

**Scope:** Choose one approach; at minimum README + optional shared helper `api/lib/rateLimit.ts`

**Prompt (copy-paste):**

> Add abuse protection for POST endpoints under `api/create-*` and `api/capture-*`.
>
> **Option A (documentation-first, no code):** In README, add a “Security” subsection: configure Vercel Firewall / bot protection rules for `/api/create-*` and `/api/capture-*`; recommend per-IP limits and blocking anonymous high-frequency POSTs.
>
> **Option B (code):** Implement a minimal rate limiter:
> 1. Use a serverless-friendly store (e.g. Upstash Redis) with env vars `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.
> 2. Create `api/lib/rateLimit.ts` exporting `assertWithinLimit(req, keyPrefix, limit, windowSeconds)` using `x-forwarded-for` or `x-real-ip` from `VercelRequest`.
> 3. Call it at the start of each payment-related handler; return `429` with `Retry-After` when exceeded.
> 4. If Redis is not configured, log a warning once and skip limiting (dev), but in production require env vars or fail closed—**pick one policy and document it**.

**Acceptance criteria:**

- [ ] README explains how production is protected.
- [ ] If Option B: payment routes return 429 under burst traffic in a test scenario.

---

## 8. Deeper health check (optional)

**Context:** `api/health.ts` only returns JSON `{ ok: true }`.

**Goal:** Optional `?deep=1` query that checks Supabase reachability (simple `select` or REST ping) without exposing secrets.

**Scope:**

- `api/health.ts`
- README

**Prompt (copy-paste):**

> Extend `api/health.ts`:
>
> 1. Default `GET` remains fast and returns `{ ok: true, service: '...' }`.
> 2. If query `deep=1` is present, attempt a lightweight Supabase check using `SUPABASE_URL` + `SUPABASE_ANON_KEY` or service key: e.g. `from('programs').select('id').limit(1)` with short timeout. Return `200` with `{ ok: true, supabase: 'ok' }` or `503` with `{ ok: false, supabase: 'error' }` without leaking stack traces.
> 3. Document that deep checks should not be called at high frequency by public monitors (rate limit or use only internal uptime tools).

**Acceptance criteria:**

- [ ] Shallow health unchanged.
- [ ] Deep mode fails gracefully when Supabase env is missing.

---

## 9. Production content: seed / CMS checklist

**Context:** SQL migrations do not guarantee FAQs, programs, and blog posts exist on a fresh hosted project.

**Goal:** Operational checklist + optional script reference.

**Scope:**

- `README.md` or `docs/content-launch.md`

**Prompt (copy-paste):**

> Document how to populate production content after `supabase db push`.
>
> 1. Add `docs/content-launch.md` listing: programs (`programs` table, `published`), FAQs, blog posts, `site_settings`, storage buckets if media is used, and image URLs (local `/images/...` vs remote).
> 2. Reference `supabase/seed.sql` if applicable: when it is safe to run on production (usually **not** without review), vs copying from staging.
> 3. Include a minimal “smoke test” list of URLs: `/`, `/kenya`, `/faq`, `/blog`, `/donate`, one program detail URL, `/api/sitemap.xml`.

**Acceptance criteria:**

- [ ] A new operator can follow the doc without reading the whole codebase.

---

## 10. `VITE_PUBLIC_SITE_URL` validation at build time

**Context:** Empty or wrong canonical base breaks `PageSeo`, `getSiteUrl`, and sitemap mental model.

**Goal:** Fail CI or warn loudly when production build lacks the variable.

**Scope:**

- `vite.config.ts` or a small `scripts/check-public-site-url.mjs` run in `npm run build`

**Prompt (copy-paste):**

> Add a build-time guard for production canonical URL.
>
> 1. When `process.env.VERCEL_ENV === 'production'` or when an env `REQUIRE_SITE_URL=1` is set, require `VITE_PUBLIC_SITE_URL` to be a non-empty `https://` URL without trailing slash (or normalize in code and document).
> 2. If missing, `console.error` a clear message and `process.exit(1)` during `vite build`.
> 3. Document in README that Vercel Production must set `VITE_PUBLIC_SITE_URL`.

**Acceptance criteria:**

- [ ] Vercel production builds fail fast if misconfigured.
- [ ] Local `npm run build` without Vercel env still works unless `REQUIRE_SITE_URL` is set.

---

## 11. Automated tests (API payloads + critical path)

**Context:** No tests under `src/` or `api/` in-repo.

**Goal:** Minimal high-value tests without a full E2E suite.

**Scope:**

- Add `vitest` (aligns with Vite) or Node `test` runner
- `api/lib/applicationPayload.ts`, `api/lib/donationPayload.ts` normalization tests

**Prompt (copy-paste):**

> Add a minimal test setup.
>
> 1. Add Vitest to devDependencies; add `"test": "vitest run"` to `package.json`.
> 2. Write unit tests for `normalizeApplicationBody` / donation normalization (valid body, missing fields, invalid amounts) by exporting testable pure functions or importing the existing module if already pure.
> 3. Add CI step in `.github/workflows/ci.yml` to run `npm run test` after `npm ci`.
> 4. Keep tests fast; no network calls.

**Acceptance criteria:**

- [ ] `npm run test` passes locally and in CI.

---

## 12. Route-level code splitting (performance)

**Context:** Vite build warns about large JS chunks.

**Goal:** Lazy-load admin and heavy pages.

**Scope:**

- `src/router.tsx`
- Possibly React `lazy` + `Suspense` with a small loading fallback

**Prompt (copy-paste):**

> Reduce initial bundle size using React.lazy for routes.
>
> 1. Convert imports of large page components (at minimum all `/admin/*` pages and optionally `DonatePage`, `ApplyPage`, `BlogPostPage`) to `React.lazy(() => import('...'))`.
> 2. Wrap `RouterProvider` or the outlet in `Suspense` with an accessible loading fallback (text or spinner consistent with design).
> 3. Verify `npm run build` chunk sizes improve and no hydration issues.
> 4. Ensure error boundaries still work.

**Acceptance criteria:**

- [ ] Lighthouse / build output shows smaller entry chunk or improved lazy chunks.
- [ ] No broken deep links or admin routes.

---

## 13. Supabase Auth URL configuration checklist

**Context:** Hosted Supabase requires correct Site URL and redirect allow list.

**Goal:** Document once for Vercel + custom domain.

**Scope:**

- `README.md` or `docs/content-launch.md`

**Prompt (copy-paste):**

> Add a checklist for Supabase Authentication settings when deploying to Vercel:
>
> 1. Site URL = production canonical origin.
> 2. Additional redirect URLs: Vercel preview URLs pattern if staff log in on preview; `http://localhost:5173` for local.
> 3. Email templates point to correct domain if magic links are used later.
> 4. Note relationship between `VITE_SUPABASE_URL` and Auth redirect flows.

**Acceptance criteria:**

- [ ] Checklist is copy-paste friendly for a launch runbook.

---

## Using this document

- Implement sections **1–3, 4, 6, 9, 13** first for **security + SEO + stability** with low infrastructure cost.
- Add **7, 10, 11, 12** as the next increment.
- Treat **5** and **8** as polish once the above is stable.
