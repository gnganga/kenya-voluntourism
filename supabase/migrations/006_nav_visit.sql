-- Primary nav: add Explore Kenya (/visit) between programs and FAQ.

update public.site_settings
set nav_items = '[
  {"label": "Kenya programs", "href": "/kenya"},
  {"label": "Explore Kenya", "href": "/visit"},
  {"label": "FAQ", "href": "/faq"},
  {"label": "Blog", "href": "/blog"}
]'::jsonb
where id = 1;
