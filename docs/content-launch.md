# Production Content Launch Runbook

Use this checklist after `npx supabase db push` on a hosted Supabase project.

## 1) Baseline: schema + env

- Confirm latest migrations are applied (`supabase/migrations/*`).
- Confirm Vercel server env is set (`SUPABASE_URL`, `SUPABASE_SECRET_KEY` or `SUPABASE_SERVICE_ROLE_KEY`).
- Confirm client env (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_PUBLIC_SITE_URL`) is correct.

## 2) What must exist in production content

Populate/review these core tables in Supabase:

- `site_settings`
  - brand text, nav/footer links, contact fields, social URLs
- `programs`
  - required display fields + `published = true` for public pages
  - verify `slug` uniqueness and `hero_image_url`
- `faqs`
  - include `published = true` rows in expected categories/order
- `blog_posts`
  - public listing/detail requires `published = true`
- `donations` / `applications`
  - created by runtime flows; verify schema only (do not seed fake prod records unless needed)

## 3) Media and image strategy

Choose one path and keep it consistent:

- **Static local paths** (recommended for stability)
  - Store images under `public/images/...`
  - DB URLs like `/images/programs/<slug>/hero.jpg`
- **Remote URLs** (hotlinked)
  - DB stores full `https://...` URLs
  - More fragile if external hosts change

If migrating remote images to local static files:

```bash
npm run programs:download-images
# optional DB rewrite (requires server key)
npm run programs:download-images:db
```

## 4) Seed guidance (`supabase/seed.sql`)

- `supabase/seed.sql` is intended for local/dev convenience.
- Do **not** run seed blindly on production.
- For production:
  - either curate SQL manually,
  - or copy vetted content from staging,
  - or use admin CMS pages to publish content.

## 5) Staff/admin readiness

- Ensure at least one staff user exists in Supabase Auth.
- Set admin profile flag:

```sql
update public.profiles
set is_admin = true
where email = 'you@example.com';
```

- Production should keep public signups disabled/invite-only in Supabase Auth settings.

## 6) Pre-launch smoke test URLs

Run through these after deployment:

- `/`
- `/kenya`
- `/faq`
- `/blog`
- `/donate`
- One known program detail: `/kenya/programs/<known-slug>`
- `/api/sitemap.xml`
- `/api/health`
- Optional deep check: `/api/health?deep=1`

## 7) Expected outcomes

- Program cards/details render with images and no broken links.
- FAQ and blog pages show published rows.
- Sitemap includes dynamic program/blog URLs.
- Donate/apply API routes respond (200/4xx expected by flow, no 5xx).

## 8) Rollback / quick fix notes

- If content is incomplete, unpublish broken rows (`published = false`) rather than deleting.
- If image links are broken, switch to known-good `/images/...` assets.
- If sitemap is static-only, verify server Supabase env for `api/sitemap.xml`.
