-- Replace removed Unsplash asset IDs (404) and align imagery with Kenya-authentic Unsplash results.
-- See migration comments in 013 for license; attribution via Unsplash source links on photo pages.

update public.programs set
  hero_image_url = 'https://images.unsplash.com/photo-1770283556599-9ce7898ffbd1?auto=format&fit=crop&w=1600&q=80',
  gallery_urls = array[
    'https://images.unsplash.com/photo-1766407354000-54a7129f7140?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1529390079861-591de354faf5?auto=format&fit=crop&w=1200&q=80'
  ],
  seo_og_image_url = 'https://images.unsplash.com/photo-1770283556599-9ce7898ffbd1?auto=format&fit=crop&w=1600&q=80'
where slug = 'community-development-kenya';

update public.programs set
  gallery_urls = array[
    'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1735792339621-2846f164b78f?auto=format&fit=crop&w=1200&q=80'
  ]
where slug = 'medical-health-outreach-kenya';

update public.programs set
  gallery_urls = array[
    'https://images.unsplash.com/photo-1729691032175-d6edd1581a31?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=1200&q=80'
  ]
where slug = 'youth-community-care-kenya';

update public.programs set
  gallery_urls = array[
    'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1769708046949-108aa733f753?auto=format&fit=crop&w=1200&q=80'
  ]
where slug = 'sports-coaching-kenya';

update public.programs set
  hero_image_url = 'https://images.unsplash.com/photo-1669196741160-8fc1c0ca925b?auto=format&fit=crop&w=1600&q=80',
  gallery_urls = array[
    'https://images.unsplash.com/photo-1691326564837-51e3619f1d70?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=1200&q=80'
  ],
  seo_og_image_url = 'https://images.unsplash.com/photo-1669196741160-8fc1c0ca925b?auto=format&fit=crop&w=1600&q=80'
where slug = 'agriculture-food-security-kenya';

update public.programs set
  gallery_urls = array[
    'https://images.unsplash.com/photo-1606322958887-913deb8fed0e?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1729691031598-a97244ce0503?auto=format&fit=crop&w=1200&q=80'
  ]
where slug = 'teaching-coastal-mombasa-kenya';
