-- Kenya-specific Unsplash imagery for programs whose previous photos read as generic stock.
-- Unsplash License: https://unsplash.com/license — attribute photographers via source links when publishing.

-- Construction: school on Kenyan campus + safe site work + partner planning
update public.programs set
  hero_image_url = 'https://images.unsplash.com/photo-1747854828989-5c8408a8f0bc?auto=format&fit=crop&w=1600&q=80',
  gallery_urls = array[
    'https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1529390079861-591de354faf5?auto=format&fit=crop&w=1200&q=80'
  ],
  seo_og_image_url = 'https://images.unsplash.com/photo-1747854828989-5c8408a8f0bc?auto=format&fit=crop&w=1600&q=80'
where slug = 'construction-community-builds-kenya';

-- Coastal teaching: Swahili coast + Kenyan classroom learners
update public.programs set
  hero_image_url = 'https://images.unsplash.com/photo-1680346087980-1dbc57f7ba56?auto=format&fit=crop&w=1600&q=80',
  gallery_urls = array[
    'https://images.unsplash.com/photo-1606322958887-913deb8fed0e?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1729691031598-a97244ce0503?auto=format&fit=crop&w=1200&q=80'
  ],
  seo_og_image_url = 'https://images.unsplash.com/photo-1680346087980-1dbc57f7ba56?auto=format&fit=crop&w=1600&q=80'
where slug = 'teaching-coastal-mombasa-kenya';

-- Women's empowerment: Nairobi-area empowerment messaging + livelihood skills + community
update public.programs set
  hero_image_url = 'https://images.unsplash.com/photo-1771934218837-f6e327f2f1b0?auto=format&fit=crop&w=1600&q=80',
  gallery_urls = array[
    'https://images.unsplash.com/photo-1637997840862-9aafaf835eed?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1766407354000-54a7129f7140?auto=format&fit=crop&w=1200&q=80'
  ],
  seo_og_image_url = 'https://images.unsplash.com/photo-1771934218837-f6e327f2f1b0?auto=format&fit=crop&w=1600&q=80'
where slug = 'women-empowerment-kenya';

-- Core CMS seeds (002): Nairobi teaching & literacy
update public.programs set
  hero_image_url = 'https://images.unsplash.com/photo-1747854828989-5c8408a8f0bc?auto=format&fit=crop&w=1600&q=80',
  gallery_urls = array[
    'https://images.unsplash.com/photo-1729691032175-d6edd1581a31?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1606322958887-913deb8fed0e?auto=format&fit=crop&w=1200&q=80'
  ],
  seo_og_image_url = 'https://images.unsplash.com/photo-1747854828989-5c8408a8f0bc?auto=format&fit=crop&w=1600&q=80'
where slug = 'teaching-kenya';

-- Core CMS seeds: Nairobi childcare & early years
update public.programs set
  hero_image_url = 'https://images.unsplash.com/photo-1637148734636-906c24feeb55?auto=format&fit=crop&w=1600&q=80',
  gallery_urls = array[
    'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1638628935870-b41fcd837b7e?auto=format&fit=crop&w=1200&q=80'
  ],
  seo_og_image_url = 'https://images.unsplash.com/photo-1637148734636-906c24feeb55?auto=format&fit=crop&w=1600&q=80'
where slug = 'childcare-kenya';

-- Core CMS seeds: Lake Naivasha birds & wetland (raptor / conservation context)
update public.programs set
  hero_image_url = 'https://images.unsplash.com/photo-1663429975635-1f0bd8c9a62c?auto=format&fit=crop&w=1600&q=80',
  gallery_urls = array[
    'https://images.unsplash.com/photo-1710136404467-6c6c6d6e9566?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1736763373917-54abb20dec8c?auto=format&fit=crop&w=1200&q=80'
  ],
  seo_og_image_url = 'https://images.unsplash.com/photo-1663429975635-1f0bd8c9a62c?auto=format&fit=crop&w=1600&q=80'
where slug = 'raptor-conservation-kenya';
