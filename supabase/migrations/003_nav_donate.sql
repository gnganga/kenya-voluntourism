-- Refresh primary nav: Donate in menu; Apply stays the sole header CTA (not in JSON).
-- Donate is a dedicated header button; keep this list to content pages only.
update public.site_settings
set nav_items = '[
  {"label": "Kenya programs", "href": "/kenya"},
  {"label": "FAQ", "href": "/faq"},
  {"label": "Blog", "href": "/blog"}
]'::jsonb
where id = 1;
