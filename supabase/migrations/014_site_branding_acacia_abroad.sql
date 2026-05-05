-- Rebrand defaults to Acacia Abroad (existing rows keep admin overrides until updated).
update public.site_settings
set
  site_name = 'Acacia Abroad',
  tagline = 'Ethical roots. Boundless horizons.',
  footer_blurb = 'Acacia Abroad connects ethical travelers with community-led volunteer placements in Kenya — transparent fees, trusted partners, and safeguarding you can verify.',
  default_seo_title = 'Acacia Abroad — Ethical volunteer travel in Kenya',
  default_seo_description = 'Volunteer in Kenya with purpose: clear pricing, local partnerships, childcare & teaching safeguards, and optional safari weekends.',
  updated_at = now()
where id = 1;
