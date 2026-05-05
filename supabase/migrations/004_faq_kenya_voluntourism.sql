-- Kenya voluntourism FAQ library: original copy for SEO + FAQPage JSON-LD.
-- Replaces any previous seed rows (idempotent content refresh).

delete from public.faqs;

insert into public.faqs (question, answer_markdown, sort_order, published) values
(
  'How do I volunteer in Kenya with you?',
  $faq$
1. Open **[Kenya programs](/kenya)** and choose a placement that matches your skills and dates.
2. Start **[Apply](/apply)** from the header, select your program, and complete the form.
3. Pay the **registration fee** securely (we use Stripe) so we can hold your dates and begin coordination.
4. Our team emails **pre-departure steps**: orientation, safeguarding (for teaching/childcare), and balance details where applicable.

Most volunteers are based in **Nairobi**, with some wildlife-focused options near **Lake Naivasha**. We focus on **ethical, partner-led** work—supporting local staff rather than replacing them.
$faq$,
  0,
  true
),
(
  'Why volunteer in Kenya?',
  $faq$
Kenya combines **community need**, **English-friendly environments**, and **world-class travel** responsibly planned around your days off.

Volunteering here can mean better **literacy and childcare outcomes**, stronger **local NGOs**, and **cross-cultural exchange**—when placements are **safeguarded**, **transparent on fees**, and **co-designed with hosts**. That is the standard we aim for on every Nairobi and Naivasha project we list.
$faq$,
  1,
  true
),
(
  'Where are your Kenya programs located?',
  $faq$
Most placements are in **Nairobi**, Kenya’s capital—ideal for **schools**, **childcare centres**, and **health observation** roles with our partners.

**Lake Naivasha** and the wider Rift Valley host **conservation and wildlife rehabilitation** style programs where listed. Weekend trips to **Maasai Mara**, **Hell’s Gate**, **Amboseli**, or the coast are popular add-ons **you book after** placement confirmation (we share vetted operators—not a substitute for your own travel insurance and judgment).
$faq$,
  2,
  true
),
(
  'What kinds of volunteer programs do you offer?',
  $faq$
Typical categories include:

- **Teaching & literacy support** — assist in classrooms, small groups, and learning resources.
- **Childcare** — play, routines, and nurturing support **under local supervision** (background checks required).
- **Healthcare observation** — for students and professionals with credentials we verify per partner rules.
- **Conservation / rehabilitation** — where published, hands-on work with **licensed** facilities only.

Exact offerings change; the live list is always on **[Kenya programs](/kenya)**.
$faq$,
  3,
  true
),
(
  'What are the requirements and eligibility?',
  $faq$
Generally you should:

- Meet the **minimum age** shown on each program (often **17+** or **18+** depending on placement).
- Bring a **flexible, respectful attitude** and willingness to follow **local lead staff**.
- Complete a **criminal background check** for any **child-facing** role (teaching, childcare).
- Share **truthful health information** and vaccination status where partners require it.

**Medical / nursing** tracks may need a CV, school letter, scrub/lab coat, and extra documentation—details arrive after you apply.
$faq$,
  4,
  true
),
(
  'How much does it cost—and what do fees cover?',
  $faq$
**Published “from” prices** on each program page are **per week** unless stated otherwise and **exclude** international flights, visas, and personal travel.

Fees are designed to cover **partner coordination**, **safe basic accommodation**, **meals** (usually 2–3 per day where stated), **airport pickup** when included, **orientation**, and **in-country support**.

You’ll pay a **registration fee** online to confirm; **remaining balance** timing and method are emailed after acceptance. **Donations** on our **[Donate](/donate)** page support community projects **separate from** your program invoice.
$faq$,
  5,
  true
),
(
  'Can I volunteer in Kenya for free?',
  $faq$
**Hosted international volunteering** almost always carries a **program fee**: hosts must cover meals, beds, coordination, insurance expectations, and compliance.

You **can** fundraise from friends and family, apply for **bursaries**, or pair with **university grants**—but you should still expect to meet the **published fee** unless we confirm a scholarship in writing.

**“Free” volunteering** without oversight often lacks **safeguarding**, **insurance**, and **fair pay for local staff**—we don’t recommend it for childcare or teaching.
$faq$,
  6,
  true
),
(
  'Is it safe to volunteer in Kenya?',
  $faq$
No travel is **risk-free**. We work with partners who use **vetted accommodation areas**, **orientation on local norms**, and **24/7 contact lines** for active volunteers.

**You** should: follow security briefings, avoid isolated travel at night with valuables, use licensed taxis, and keep family informed of your itinerary. Carry **travel insurance** that covers **medical evacuation** and activities you plan (e.g. safari).

Check your government’s **travel advisory** before booking; final go/no-go is always **your decision**.
$faq$,
  7,
  true
),
(
  'What should I pack for Nairobi?',
  $faq$
**Basics**

- **Layers** for cool mornings/warm days; modest clothing for schools and community sites.
- **Sturdy shoes**, flip-flops, **sun hat**, **reusable bottle**, **power adapter** (UK-style plugs).
- **Quick-dry towel** (not always supplied), **small daypack**, **zip pouches** for cash/cards.

**Health**

- **Insect repellent** (DEET or effective alternative) and any **prescribed antimalarial** per your doctor—not us.
- **Basic first-aid**, hand sanitiser, copies of passport and insurance.

You can buy many items in Nairobi; pack **critical meds** in carry-on.
$faq$,
  8,
  true
),
(
  'When is the best time to volunteer in Kenya?',
  $faq$
Placements run **year-round**. **Nairobi** sits at altitude—days are mild-to-warm most of the year.

**Dry seasons** (roughly **January–February** and **July–October**) are popular for **safaris** and clearer skies. **March–May** “long rains” and **October–December** shorter rains can mean afternoon showers—projects still operate.

Book **flights and safaris** early for **July–August** peak season.
$faq$,
  9,
  true
),
(
  'Who can volunteer—students, families, groups?',
  $faq$
We welcome **university students**, **gap-year travellers**, **career break professionals**, and some **family** placements where the program explicitly allows it.

**Groups** (schools, faith communities, corporates) should **email us early** for bespoke dates and safeguarding paperwork.

**Teen** placements require **guardian consent** and stricter supervision rules—only where the program lists a suitable minimum age.
$faq$,
  10,
  true
),
(
  'Do I need a visa for Kenya?',
  $faq$
Most visitors need an **electronic travel authorisation (eTA)** or visa **before** arrival—rules change, so verify on Kenya’s **official immigration** portal close to travel.

Your passport should be valid **at least six months** beyond exit and have **blank pages**.

We **cannot** obtain visas on your behalf; allow **processing time** before you book non-refundable flights.
$faq$,
  11,
  true
),
(
  'Can healthcare students join a medical placement?',
  $faq$
**Observation-style** healthcare projects may accept **pre-med, nursing, and allied health** students when partners have capacity.

Expect **shadowing**, **vitals practice** where permitted, **ward admin**, and **strict supervision**—not independent diagnosis or prescription.

You’ll usually submit a **background check**, **CV**, **school letter**, and **vaccination record**. Bring **scrubs** and **closed clinical shoes** if confirmed.
$faq$,
  12,
  true
),
(
  'Can I volunteer for only one or two weeks?',
  $faq$
Yes—where a program lists **short minimum durations**, you can join for **one or two weeks**. Shorter stays still require **full orientation** and **safeguarding** onboarding.

**Teaching and childcare** partners often prefer **2+ weeks** so children see consistent faces—check each listing.

Weekends are typically **free** for Nairobi sights or an **add-on safari** you arrange separately.
$faq$,
  13,
  true
),
(
  'Can I stay longer—up to several months?',
  $faq$
Many programs accept stays up to **~24 weeks** depending on visa length and partner capacity.

**Extensions** must be agreed **before** your visa expires and may require **extra local fees**. Long-stay volunteers should plan **budget**, **mental health support**, and **communication home**.

Contact us during your placement if you want to **extend**; we’ll check partner availability.
$faq$,
  14,
  true
),
(
  'Will I have free time to explore Kenya?',
  $faq$
**Weekdays** are usually **project hours** (often mornings/afternoons, Monday–Friday). **Evenings and weekends** are yours for **markets**, **cafés**, **museums**, and **city parks**.

Popular **Nairobi** stops: **Nairobi National Park**, **David Sheldrick Wildlife Trust**, **Giraffe Centre**, **Karen Blixen Museum**.

**Safaris** and **coast trips** are best booked as **weekend or multi-day tours** with reputable operators once you’re settled—never compromise **rest** before heavy project days.
$faq$,
  15,
  true
),
(
  'How do payments and refunds work?',
  $faq$
**Registration** is paid online via **Stripe Checkout**. You’ll receive **email confirmation** with next steps.

**Refund and deferral rules** depend on how close you cancel to your start date and whether partners have already incurred costs—your confirmation pack spells out the **fair policy** we apply.

Chargebacks without contacting us first **delay** placements for everyone; talk to us if your plans change.
$faq$,
  16,
  true
),
(
  'Is voluntourism ethical—and how do you safeguard children?',
  $faq$
Ethical placements **prioritise local leadership**, **transparent money**, **fair labour**, and **child protection**.

We require **background checks** for child-facing roles, **no unsupervised** one-to-one contact, and **social-media rules** that protect minors. If a partner or volunteer behaves inappropriately, **report it** immediately to in-country staff and, if needed, local authorities.

If something feels “off” during recruitment, **walk away**—trust your instincts.
$faq$,
  17,
  true
);
