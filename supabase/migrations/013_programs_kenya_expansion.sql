-- Additional Kenya volunteer programs (original copy for Kenya Voluntourism).
-- Hero/gallery: Unsplash (https://unsplash.com/license). Use `?auto=format&fit=crop&w=...&q=80` — raw
-- `photo-*` links without params may 404. Imagery is Kenya-tagged or East-Africa rural/urban where noted.
-- Does not modify existing slugs: teaching-kenya, childcare-kenya, raptor-conservation-kenya.
-- If this migration already ran, apply 015_program_images_kenya_authentic.sql to refresh removed Unsplash assets.

insert into public.programs (
  slug, title, location, duration_min_weeks, duration_max_weeks, start_dates_note, min_age,
  price_from, currency, teaser, body_markdown, hero_image_url, gallery_urls, impact_blurb, eligibility, sdg_tags,
  featured, sort_order, published, seo_title, seo_description, seo_og_image_url
) values
(
  'community-development-kenya',
  'Community development & grassroots projects',
  'Nairobi & surrounding communities',
  2, 16,
  'Monthly cohort arrivals — pick your window on apply',
  18,
  325, 'USD',
  'Roll up your sleeves on locally led projects: youth hubs, clean water awareness, and small infrastructure wins you can see before you leave.',
  $c1$## Why this placement hits different
You are not "fixing" a community — you are **backing Kenyan leaders** who already know what works. Days mix field activities, workshops, and reflection so you leave with context, not just photos.

## A week can look like
- Co-facilitating life-skills sessions with local mentors  
- Supporting community events, registration drives, or digital literacy tasters  
- Light documentation or storytelling **only** where partners request it  

## Evenings & weekends
Nairobi’s food scene, live music, and weekend add-ons (safari, Rift lakes) are easy to bolt on — ask us when you apply.

## Ready when you are
If you want **purpose + structure + transparent fees**, start your application — we confirm placement and safeguarding steps by email.
$c1$,
  'https://images.unsplash.com/photo-1770283556599-9ce7898ffbd1?auto=format&fit=crop&w=1600&q=80',
  array[
    'https://images.unsplash.com/photo-1766407354000-54a7129f7140?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1529390079861-591de354faf5?auto=format&fit=crop&w=1200&q=80'
  ],
  'Supports locally prioritized SDGs through vetted partners and co-designed weekly goals.',
  array['18+', 'Open to orientation on power dynamics and ethical storytelling', 'Basic fitness for community walks'],
  array['Sustainable Cities and Communities', 'Reduced Inequalities'],
  true, 10, true,
  'Community development volunteering in Kenya | Kenya Voluntourism',
  'Join ethical community development volunteering in Kenya: grassroots projects, local leadership, transparent fees, and pre-departure support.',
  'https://images.unsplash.com/photo-1770283556599-9ce7898ffbd1?auto=format&fit=crop&w=1600&q=80'
),
(
  'medical-health-outreach-kenya',
  'Medical & health outreach support',
  'Nairobi, Mombasa & partner clinic hubs',
  2, 12,
  'Credential review required — rolling starts',
  20,
  425, 'USD',
  'Shadow and assist under supervision in outreach clinics and health education — built for students and early-career health professionals.',
  $c2$## Built for learning, not improvising
This track is **observation and assistance only** where licensed staff direct scope. You will strengthen health literacy, triage flow, and patient comfort — not replace clinicians.

## You might contribute to
- Vital signs practice stations supervised by nurses  
- Community talks on hygiene, nutrition, or chronic disease basics  
- Clinic admin and patient navigation where English helps  

## Important
Placement depends on **credentials, immunizations, and partner capacity**. We are transparent if dates need to shift.

## Take the next step
Apply with your availability — we map you to the right partner site and send onboarding checklists.
$c2$,
  'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1600&q=80',
  array[
    'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1735792339621-2846f164b78f?auto=format&fit=crop&w=1200&q=80'
  ],
  'Improves access to health information and dignified clinic experiences in underserved catchments.',
  array['Health-related studies or training preferred', 'Up-to-date vaccinations per partner policy', 'Professional conduct agreement'],
  array['Good Health and Well-being'],
  true, 11, true,
  'Medical volunteering Kenya | ethical health outreach | Kenya Voluntourism',
  'Ethical medical and health outreach volunteering in Kenya: supervised placements, outreach education, and clear eligibility requirements.',
  'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1600&q=80'
),
(
  'youth-community-care-kenya',
  'Youth & family community care',
  'Nairobi & Kakamega partner sites',
  2, 12,
  'Starts most months — safeguarding onboarding on arrival',
  20,
  340, 'USD',
  'Structured time with children and youth in **safeguarded** partner settings — play, tutoring, and confidence-building alongside Kenyan staff at all times.',
  $c3$## Ethical childcare-adjacent volunteering
We prioritize **child protection**, staff ratios, and predictable routines. You will never be sole caregiver; you amplify programs that already exist.

## Sample activities
- Homework clubs and reading buddies in small groups  
- Sports and games co-led with local coaches  
- Creative corners (art, music) with supplied materials  

## Who thrives here
Patient listeners who celebrate small wins and follow house rules without ego.

## Apply with confidence
Tell us your skills and dates — we match you to a site that fits and send safeguarding materials before travel.
$c3$,
  'https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&w=1600&q=80',
  array[
    'https://images.unsplash.com/photo-1729691032175-d6edd1581a31?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=1200&q=80'
  ],
  'Protects dignity and learning outcomes for vulnerable children through vetted, co-present volunteering.',
  array['Criminal background check', 'Two references', 'Child-safeguarding attestation'],
  array['Quality Education', 'Reduced Inequalities'],
  true, 12, true,
  'Youth volunteering Kenya | ethical childcare support | Kenya Voluntourism',
  'Ethical youth and family volunteering in Kenya: safeguarding-first placements, co-led activities, and transparent program fees.',
  'https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&w=1600&q=80'
),
(
  'urban-community-outreach-kenya',
  'Urban community outreach (Nairobi)',
  'Nairobi partner neighborhoods',
  2, 10,
  'Biweekly arrivals with orientation day',
  18,
  315, 'USD',
  'Walk alongside local organizers serving underserved neighborhoods: food programs, youth drop-ins, and skills micro-workshops.',
  $c4$## Grounded, respectful street presence
Outreach is **invitation-only** through trusted hosts. You will debrief daily, wear modest kit when requested, and defer to community safety norms.

## Typical contributions
- Packing and distributing dignity kits  
- Mentoring CV basics or mock interviews in youth centers  
- Event logistics for health fairs or registration drives  

## Why travelers choose this
If you want **high human contact** and honest conversations about urban Kenya, this is your lane.

## Start your application
Pick dates on apply — we translate your skills into a weekly plan partners can actually use.
$c4$,
  'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=1600&q=80',
  array[
    'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80'
  ],
  'Channels volunteer energy into partner-led services that reduce day-to-day friction for families.',
  array['18+', 'Cultural humility training (provided)', 'Comfortable on foot in busy neighborhoods'],
  array['No Poverty', 'Sustainable Cities and Communities'],
  false, 13, true,
  'Nairobi community outreach volunteering | Kenya Voluntourism',
  'Volunteer in Nairobi community outreach: ethical urban programs, local hosts, and structured support from Kenya Voluntourism.',
  'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=1600&q=80'
),
(
  'construction-community-builds-kenya',
  'Construction & community builds',
  'Nairobi & rural partner sites',
  2, 12,
  'Tool safety day on arrival — most cohorts start mid-month',
  18,
  335, 'USD',
  'Renovate classrooms, improve wash points, and learn practical building skills with a crew that actually lives here year-round.',
  $c5$## Real tools, real timelines
Projects are scoped so volunteers **finish what they start** — paint that lasts, roofs that seal, benches kids can lean on.

## You will learn
- Mixing ratios, leveling basics, and safe ladder discipline  
- How procurement works when budgets are tight  
- How to celebrate handover day with the community  

## Fitness note
Expect warm days and early starts — hydration and hats are non-negotiable.

## Claim your spot
Apply now — we hold your cohort dates once the registration step is complete.
$c5$,
  'https://images.unsplash.com/photo-1747854828989-5c8408a8f0bc?auto=format&fit=crop&w=1600&q=80',
  array[
    'https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1529390079861-591de354faf5?auto=format&fit=crop&w=1200&q=80'
  ],
  'Improves safe learning and gathering spaces while transferring practical skills to volunteers.',
  array['Closed-toe boots required', 'Comfortable with physical labor', 'Team-first attitude'],
  array['Industry, Innovation and Infrastructure', 'Quality Education'],
  false, 14, true,
  'Construction volunteering Kenya | school renovation | Kenya Voluntourism',
  'Hands-on construction volunteering in Kenya: ethical community builds, tool safety, and partner-led project timelines.',
  'https://images.unsplash.com/photo-1747854828989-5c8408a8f0bc?auto=format&fit=crop&w=1600&q=80'
),
(
  'sports-coaching-kenya',
  'Sports coaching & youth athletics',
  'Nairobi & Mombasa',
  2, 10,
  'Term-time friendly — ask for school-holiday blocks',
  18,
  310, 'USD',
  'Run drills, build confidence, and model teamwork with Kenyan coaches — football, athletics, and mixed-gender sessions where partners allow.',
  $c6$## Energy meets structure
Sessions are **planned with local leads** so kids progress, not just sweat. You will adapt drills for mixed skill levels and celebrate attendance streaks.

## Bring your best
- Whistle optional — enthusiasm mandatory  
- Simple English cues + body language go far  
- First-aid awareness (we brief you)  

## After practice
Sunsets on the coast or city eats with your cohort — this placement pairs well with weekend adventure add-ons.

## Book your dates
Apply with your sport strengths — we align you to a partner school or club that fits.
$c6$,
  'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1600&q=80',
  array[
    'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1769708046949-108aa733f753?auto=format&fit=crop&w=1200&q=80'
  ],
  'Boosts adolescent well-being through consistent coaching, fair play, and inclusive sessions.',
  array['Sport or coaching experience helpful', 'Respect for partner gender-participation policies', '18+'],
  array['Good Health and Well-being', 'Quality Education'],
  true, 15, true,
  'Sports coaching volunteer Kenya | football & athletics | Kenya Voluntourism',
  'Sports coaching volunteering in Kenya: partner-led youth programs, Nairobi and Mombasa sites, ethical placements.',
  'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1600&q=80'
),
(
  'agriculture-food-security-kenya',
  'Agriculture & food security',
  'Central & Rift partner cooperatives',
  2, 14,
  'Seasonal tasks vary — we confirm crop calendar on apply',
  18,
  305, 'USD',
  'Work with smallholder cooperatives on compost demos, nursery care, and post-harvest handling — climate-smart ideas you can take home too.',
  $c7$## Soil, stories, and systems
You will rotate through **field demos** and light data capture partners actually use (yield notes, rainfall diaries).

## Expect
- Early mornings and muddy boots some weeks  
- Guest lectures from agronomists when available  
- Market day visits to connect farm to fork  

## Impact you can measure
Partners set one KPI per cohort — volunteers see progress, not vibes-only marketing.

## Join the next cohort
Apply with your travel window — we slot you into the cooperative rhythm that matches your dates.
$c7$,
  'https://images.unsplash.com/photo-1669196741160-8fc1c0ca925b?auto=format&fit=crop&w=1600&q=80',
  array[
    'https://images.unsplash.com/photo-1691326564837-51e3619f1d70?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=1200&q=80'
  ],
  'Strengthens resilient farming practices and cooperative income for member families.',
  array['Comfort with outdoor labor', 'No unapproved pesticide handling', '18+'],
  array['Zero Hunger', 'Climate Action'],
  false, 16, true,
  'Agriculture volunteer Kenya | food security | Kenya Voluntourism',
  'Agriculture and food security volunteering in Kenya: cooperative placements, ethical field work, and climate-smart learning.',
  'https://images.unsplash.com/photo-1669196741160-8fc1c0ca925b?auto=format&fit=crop&w=1600&q=80'
),
(
  'arts-music-workshops-kenya',
  'Arts, music & creative workshops',
  'Nairobi & Kisumu youth centers',
  2, 10,
  'Showcase week optional — perform or exhibit with local hosts',
  17,
  300, 'USD',
  'Lead rhythm circles, mural blocks, and digital creativity labs — supplies provided, co-teaching with Kenyan artists.',
  $c8$## Creativity with consent
We plan **opt-in workshops** — no surprise performances on kids. You will co-design prompts with hosts and document outcomes partners can reuse.

## Bring
- A portable instrument if small (ukulele, flute) — declare on apply  
- Open ears for genres you have not heard yet  
- Patience for slower tech days when bandwidth dips  

## Why it matters
Creative confidence correlates with school attendance — partners track both.

## Reserve your week
Apply — tell us your discipline (music, visual art, digital) and we curate your schedule.
$c8$,
  'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?auto=format&fit=crop&w=1600&q=80',
  array[
    'https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=1200&q=80'
  ],
  'Expands access to creative education and safe self-expression for adolescents.',
  array['Portfolio or sample work welcome', 'Respect for copyright and cultural symbols', '17+'],
  array['Quality Education', 'Reduced Inequalities'],
  false, 17, true,
  'Arts and music volunteer Kenya | creative workshops | Kenya Voluntourism',
  'Arts and music volunteering in Kenya: ethical creative workshops, youth centers, and co-led sessions with local artists.',
  'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?auto=format&fit=crop&w=1600&q=80'
),
(
  'teaching-coastal-mombasa-kenya',
  'Teaching & literacy — coastal Kenya',
  'Mombasa & coastal partner schools',
  2, 12,
  'Aligns with Kenyan term breaks — flexible blocks in holidays',
  18,
  340, 'USD',
  'English confidence, STEM games, and classroom presence **with** Kenyan teachers — ocean breeze optional, impact mandatory.',
  $c9$## Different coast, same standards
We mirror our Nairobi teaching safeguards: **co-teaching**, prepared lesson seeds, and weekly feedback loops with head teachers.

## Classroom flavor
- Phonics relays and reader’s theater in small groups  
- Math puzzles using low-cost manipulatives  
- Debate club support for older grades  

## Live the coast
Evening swims, dhow sunsets, and Swahili phrase drops — ask us for ethical excursion shortlists.

## Your move
Apply with preferred months — we confirm school partner and safeguarding in writing.
$c9$,
  'https://images.unsplash.com/photo-1680346087980-1dbc57f7ba56?auto=format&fit=crop&w=1600&q=80',
  array[
    'https://images.unsplash.com/photo-1606322958887-913deb8fed0e?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1729691031598-a97244ce0503?auto=format&fit=crop&w=1200&q=80'
  ],
  'Reinforces literacy and STEM confidence in coastal schools with partner-approved curricula.',
  array['18+', 'Background check for school-adjacent work', 'Flexibility with heat and humidity'],
  array['Quality Education', 'Decent Work and Economic Growth'],
  false, 18, true,
  'Teaching volunteer Mombasa Kenya | coastal schools | Kenya Voluntourism',
  'Teach and support literacy in Mombasa and coastal Kenya: ethical co-teaching placements and pre-departure guidance.',
  'https://images.unsplash.com/photo-1680346087980-1dbc57f7ba56?auto=format&fit=crop&w=1600&q=80'
),
(
  'women-empowerment-kenya',
  'Women''s empowerment & livelihood skills',
  'Nairobi & Nakuru partner hubs',
  2, 12,
  'Women-centered cohort weeks — mixed-gender allies welcome where partners allow',
  18,
  330, 'USD',
  'Facilitate micro-business basics, digital shop setup, and confidence circles **led by Kenyan facilitators** you support — not replace.',
  $c10$## Power with, not power over
Sessions cover savings groups, pricing craft goods, and online safety. You bring **practice reps** and patient encouragement.

## Sample modules
- Spreadsheet templates for inventory  
- Product photography on a budget smartphone  
- Public speaking drills in English or Kiswahili basics  

## Ally note
Some weeks are women-only by partner policy — we label this clearly before you pay.

## Apply to collaborate
Share your professional skills on the form — we tailor a scope partners have requested.
$c10$,
  'https://images.unsplash.com/photo-1771934218837-f6e327f2f1b0?auto=format&fit=crop&w=1600&q=80',
  array[
    'https://images.unsplash.com/photo-1637997840862-9aafaf835eed?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1766407354000-54a7129f7140?auto=format&fit=crop&w=1200&q=80'
  ],
  'Advances gender-equal economic participation through skills and safe peer networks.',
  array['18+', 'Respect for confidential sharing in circles', 'No unsolicited personal advice in sensitive sessions'],
  array['Gender Equality', 'Decent Work and Economic Growth'],
  true, 19, true,
  'Women''s empowerment volunteer Kenya | livelihood skills | Kenya Voluntourism',
  'Women''s empowerment volunteering in Kenya: ethical livelihood skills, facilitator-led circles, and transparent fees.',
  'https://images.unsplash.com/photo-1771934218837-f6e327f2f1b0?auto=format&fit=crop&w=1600&q=80'
)
on conflict (slug) do nothing;
