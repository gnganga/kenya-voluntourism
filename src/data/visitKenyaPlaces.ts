/**
 * Visitor guides: original copy for first-time travellers. Not affiliated with parks or attractions.
 * Confirm hours, fees, and rules on official sites before travel.
 */

export type VisitSection = {
  id: string
  heading: string
  markdown: string
}

export type VisitPlace = {
  slug: string
  title: string
  seoTitle: string
  seoDescription: string
  heroImage: string
  heroAlt: string
  intro: string
  quickFacts: { label: string; value: string }[]
  firstTimerTips: string[]
  sections: VisitSection[]
  relatedSlugs: string[]
}

export const visitPlaces: VisitPlace[] = [
  {
    slug: 'nairobi',
    title: 'Nairobi for first-time visitors',
    seoTitle: 'Nairobi travel guide · National Park, elephants & Karen',
    seoDescription:
      'First visit to Nairobi? Plan Nairobi National Park, Sheldrick elephant orphanage, Giraffe Centre, Karen Blixen Museum, markets & safety tips for volunteers.',
    heroImage: '/images/visit/nairobi.jpg',
    heroAlt: 'Open grassland with city skyline in the distance at Nairobi National Park',
    intro:
      'Nairobi is many volunteers’ home base—high altitude, mild days, cool nights, and a surprising amount of wildlife on the doorstep. This guide helps you picture your first week: what to see, how to dress, and how to move around with confidence.',
    quickFacts: [
      { label: 'Altitude', value: '~1,795 m (5,900 ft) — sun is strong' },
      { label: 'Currency', value: 'Kenyan Shilling (KES); cards common in malls' },
      { label: 'Power', value: 'UK-style Type G plugs (240 V)' },
      { label: 'Getting around', value: 'Licensed taxis / ride apps; avoid unmarked cabs' },
    ],
    firstTimerTips: [
      'Carry a copy of your passport and visa—not just your phone.',
      'Dress modestly for schools and community visits; save safari-chic for weekends.',
      'Friday traffic can be heavy—leave buffer time for the airport.',
    ],
    sections: [
      {
        id: 'nairobi-national-park',
        heading: 'Nairobi National Park',
        markdown: `Kenya’s capital is one of the few places where **skyscrapers** share a fence line with **lions, rhinos, and giraffes**. The park is compact but real: golden grass, acacias, and serious wildlife.

**Why go:** A half-day or full-day **game drive** without long transfers—ideal if your volunteer schedule only has a short window.

**Practical notes:** Entry is **paid per person** and rules change; use the **official Kenya Wildlife Service** channel for current fees and gate times. Go early for light and cooler temperatures. Stay **inside the vehicle** unless your guide says otherwise.`,
      },
      {
        id: 'david-sheldrick',
        heading: 'David Sheldrick Wildlife Trust (elephant orphanage)',
        markdown: `A moving stop focused on **rescued elephant calves** and rehabilitation. Visits are usually **by appointment or timed entry**—this is not a casual drop-in zoo.

**Why go:** You see conservation up close and understand how fragile habitats and human–wildlife conflict shape Kenya.

**Etiquette:** Keep voices low, follow staff instructions, and avoid flash photography. Donations often support milk formula and keepers’ work—read their site for the latest visiting protocol.`,
      },
      {
        id: 'giraffe-centre',
        heading: 'Giraffe Centre (AFEW)',
        markdown: `A raised platform lets you meet **endangered Rothschild’s giraffes** at eye level—often a highlight for volunteers who’ve never touched a giraffe’s nose.

**Why go:** Short, family-friendly, and strong on **education** about breeding and habitat protection.

**Tip:** Combine with nearby **Karen** sights (Blixen museum, coffee) for a full calm day away from downtown hustle.`,
      },
      {
        id: 'karen-blixen',
        heading: 'Karen Blixen Museum',
        markdown: `The former home of the Danish author behind *Out of Africa* sits in the leafy **Karen** suburb. It’s less about adrenaline and more about **history, colonial context, and beautiful gardens**.

**Why go:** Context for how Kenya entered global imagination—and a peaceful hour with a guide who can answer questions honestly.`,
      },
      {
        id: 'city-pulse',
        heading: 'Markets, views & city rhythm',
        markdown: `**Karura Forest** offers shaded trails without leaving the city. **City markets** sell fabrics, crafts, and produce—go with a local friend or guide the first time, watch your bag, and enjoy the colour.

**KICC** (convention centre) has a rooftop view on days it’s open—great orientation for how sprawling Nairobi is.

**Food:** Try **ugali, sukuma wiki, nyama choma**, and fresh **mango juice**. Ask hosts where *they* eat; that’s often the best advice.`,
      },
    ],
    relatedSlugs: ['maasai-mara', 'lake-naivasha'],
  },
  {
    slug: 'maasai-mara',
    title: 'Maasai Mara National Reserve',
    seoTitle: 'Maasai Mara guide · Safari basics for first-timers',
    seoDescription:
      'Plan your first Maasai Mara safari: best seasons, Big Five, conservancies, what to pack, and how to choose ethical operators from Nairobi or Naivasha.',
    heroImage: '/images/visit/maasai-mara.jpg',
    heroAlt: 'Wildebeest and zebra on open grassland under a wide sky',
    intro:
      'The Mara is the Kenya many travellers dream about—rolling grasslands, big cats on termite mounds, and seasonal herds that turn the plains silver. If you’ve never been on safari, this is the headline act; plan it with rest days around your volunteer schedule.',
    quickFacts: [
      { label: 'Famous for', value: 'Big cats, Great Migration (timing varies)' },
      { label: 'Distance from Nairobi', value: 'Roughly 5–6+ hours by road (traffic dependent)' },
      { label: 'Fly option', value: 'Domestic flights exist—book with reputable carriers' },
      { label: 'Best light', value: 'Dawn & dusk game drives' },
    ],
    firstTimerTips: [
      'Layer clothing: chilly mornings, warm middays, cool evenings.',
      'Neutral colours (khaki, olive); avoid bright blues/black for tsetse areas.',
      'Binoculars beat phone zoom for distant cats.',
    ],
    sections: [
      {
        id: 'why-mara',
        heading: 'Why the Mara feels different',
        markdown: `Unlike a fenced park, the **Greater Mara ecosystem** blends **national reserve** land with **community conservancies** where Maasai partners co-manage wildlife and tourism.

**First-timer mindset:** You’re in a working landscape—livestock, people, and predators share space. The best guides explain **trade-offs** and **conservation fees** transparently.`,
      },
      {
        id: 'when-to-go',
        heading: 'When to visit',
        markdown: `**Dry seasons** (roughly **July–October** and **January–February**) concentrate wildlife near water and often make driving easier. **Migration river crossings** are **not on a timetable**—they depend on rain and herd movement.

**Green season** can mean fewer vehicles, lush photos, and lower prices—but some roads get muddy. There is no “bad” month; there are **different** months.`,
      },
      {
        id: 'ethical-safari',
        heading: 'Choosing an ethical safari',
        markdown: `Look for operators who:

- Employ **local guides** and pay **fair wages**
- Keep **respectful distance** from animals (no crowding for Instagram)
- Explain **park fees** and **conservancy fees** clearly
- Avoid **baiting** or stressing wildlife

You’re a guest in someone else’s home—**tipping** guides and camp staff is customary when service is good.`,
      },
    ],
    relatedSlugs: ['nairobi', 'lake-naivasha'],
  },
  {
    slug: 'lake-naivasha',
    title: 'Lake Naivasha & Hell’s Gate',
    seoTitle: 'Lake Naivasha & Hell’s Gate · Rift Valley weekend',
    seoDescription:
      'Lake Naivasha boat rides, Crescent Island walks, and cycling Hell’s Gate—Rift Valley weekend ideas for volunteers based in Nairobi.',
    heroImage: '/images/visit/lake-naivasha.jpg',
    heroAlt: 'Calm freshwater lake with trees along the shoreline',
    intro:
      'Just two hours from Nairobi (on a good day), the Naivasha area delivers hippos at sunrise, flamingo pink on the water when conditions align, and Hell’s Gate—the rare park where you can walk or cycle past zebras and giraffes.',
    quickFacts: [
      { label: 'Lake Naivasha', value: 'Freshwater Rift lake; hippo habitat' },
      { label: 'Hell’s Gate', value: 'Hiking & cycling; dramatic gorges' },
      { label: 'Combine', value: 'Day trip or 1–2 night weekend from Nairobi' },
      { label: 'Weather', value: 'Often breezy; bring a light jacket on the boat' },
    ],
    firstTimerTips: [
      'Boat skippers should keep distance from hippo pods—never swim in the lake.',
      'Hell’s Gate: carry water, sun protection, and sturdy shoes for rocky sections.',
      'Weekend traffic out of Nairobi peaks Friday afternoon—plan accordingly.',
    ],
    sections: [
      {
        id: 'naivasha-boat',
        heading: 'Lake Naivasha by boat',
        markdown: `Guided **boat trips** search for hippos, fish eagles, and sometimes **giraffe** along the shore. Early mornings are usually **calmer** and better for photos.

**Birders:** bring a checklist—Naivasha is a serious hotspot when water levels suit waders and pelicans.`,
      },
      {
        id: 'crescent-island',
        heading: 'Crescent Island & walking safaris',
        markdown: `Some operators offer **guided walks** on small sanctuaries where herbivores are habituated. This is **not** the same as walking among predators—follow your guide’s spacing rules.

**Why go:** Ground-level perspective and a gentle introduction if full safari feels overwhelming.`,
      },
      {
        id: 'hells-gate',
        heading: 'Hell’s Gate National Park',
        markdown: `Towering **red cliffs**, **geothermal steam**, and trails you can explore **on foot or bicycle** make Hell’s Gate unforgettable.

**Safety:** Weather and rockfall can affect **narrow gorges**—check conditions. **Baboons** steal snacks; zip your bag.

**Film buffs:** *The Lion King* drew inspiration from these landscapes—see if you can spot Pride Rock vibes without the crowds of a blockbuster.`,
      },
    ],
    relatedSlugs: ['nairobi', 'maasai-mara'],
  },
  {
    slug: 'amboseli',
    title: 'Amboseli National Park',
    seoTitle: 'Amboseli safari guide · Elephants & Kilimanjaro views',
    seoDescription:
      'First trip to Amboseli? Big elephant herds, Kilimanjaro backdrops, wetlands, and planning tips for volunteers adding a post-placement safari.',
    heroImage: '/images/visit/amboseli.jpg',
    heroAlt: 'Elephants walking across open plains toward distant blue mountains',
    intro:
      'Amboseli is the postcard of **elephants** strolling in front of **Mount Kilimanjaro**—when the peak clears from cloud. It’s drier, dustier, and more compact than the Mara, with fabulous **swamp elephant** viewing at certain times of day.',
    quickFacts: [
      { label: 'Signature shot', value: 'Herd + Kili — weather dependent' },
      { label: 'Wildlife', value: 'Elephants, buffalo, big cats, prolific birds' },
      { label: 'From Nairobi', value: 'Often 4–5+ hours by road; flights available' },
      { label: 'Dust', value: 'Carry lens cloths and bandana for dry season' },
    ],
    firstTimerTips: [
      'Kili “peaks out” at dawn—set expectations; clouds are normal.',
      'Respect **10-metre** (or guide-directed) wildlife distances.',
      'Support camps that hire **local staff** and pay conservancy fees.',
    ],
    sections: [
      {
        id: 'amboseli-elephants',
        heading: 'Why elephant lovers pick Amboseli',
        markdown: `**Large tuskers** and family groups often feed in **swampy meadows**, giving slow, close observation from roads designed to minimise stress.

**Ethics:** Never ask drivers to **chase** or **box in** animals for photos. Patience rewards you with natural behaviour.`,
      },
      {
        id: 'amboseli-light',
        heading: 'Light, dust & photography',
        markdown: `Morning **pink dust** and long shadows make Amboseli a **photographer’s favourite**. Midday heat can be harsh—hydrate and protect your skin.

**Gear:** Telephoto for faces; wide angle for mountain context when visible.`,
      },
      {
        id: 'amboseli-planning',
        heading: 'Fitting Amboseli into volunteer leave',
        markdown: `Amboseli pairs well with **2–3 day** add-ons after a Nairobi placement. If you only have **one** safari weekend, choose **Mara OR Amboseli** based on whether you prioritise **cats & migration drama** or **elephants & Kili silhouettes**.

Book through **reputable** Nairobi or Naivasha operators; read recent reviews mentioning **guide behaviour** and **vehicle maintenance**.`,
      },
    ],
    relatedSlugs: ['maasai-mara', 'nairobi'],
  },
  {
    slug: 'kenya-coast',
    title: 'Kenya’s coast — Mombasa & Swahili culture',
    seoTitle: 'Kenya coast travel guide · Beaches & Swahili heritage',
    seoDescription:
      'First time on Kenya’s Indian Ocean coast: Mombasa Old Town, Diani beaches, dhow culture, monsoon seasons, and respectful travel tips.',
    heroImage: '/images/visit/kenya-coast.jpg',
    heroAlt: 'Turquoise ocean meeting white sand under palm trees',
    intro:
      'After dusty safari boots, the coast feels like another country—**Swahili** rhythms, **spice** in the air, **dhow** silhouettes at sunset, and water so turquoise it looks edited. It’s farther from Nairobi, so most volunteers treat it as a **long weekend or post-program** reward.',
    quickFacts: [
      { label: 'Hub', value: 'Mombasa — historic port & gateway' },
      { label: 'Beaches', value: 'Diani & south coast famous for powder sand' },
      { label: 'Seasons', value: 'Monsoon winds affect chop & kiting—check dates' },
      { label: 'Culture', value: 'Largely Muslim; modest dress in town' },
    ],
    firstTimerTips: [
      'Swim in designated areas; respect **local swimwear** norms off resort beaches.',
      'Try **biriani, mahamri, halwa**, and fresh **coconut**—ask what’s in season.',
      'Long-distance bus or flight from Nairobi—don’t underestimate travel time.',
    ],
    sections: [
      {
        id: 'mombasa-old-town',
        heading: 'Mombasa Old Town & Fort Jesus',
        markdown: `**Narrow lanes**, carved doors, and **Fort Jesus** (UNESCO) tell the story of trade, empire, and coastal resilience.

**Why go:** Context for modern Kenya beyond savanna stereotypes. Hire a **licensed guide** for history depth and safer navigation.`,
      },
      {
        id: 'diani-beach',
        heading: 'South coast beaches',
        markdown: `**Diani** and neighbours offer **long white beaches**, kite-surfing wind in season, and reef trips when seas are calm.

**Marine ethics:** Avoid touching **coral** or chasing **turtles**; pick operators with **life-jacket** standards and **no single-use plastic** policies where possible.`,
      },
      {
        id: 'coast-respect',
        heading: 'Travel respectfully on the coast',
        markdown: `Friday **prayer times** quiet some businesses. **Alcohol** rules differ by property and neighbourhood—ask locally.

**Photography:** Always **ask people** before portraits; some areas are sensitive about cameras.

Your **volunteer** work may be inland; the coast is a chance to **listen** more than explain—Swahili phrases go a long way: *asante sana*, *habari gani*.`,
      },
    ],
    relatedSlugs: ['nairobi', 'maasai-mara'],
  },
]

const bySlug = new Map(visitPlaces.map((p) => [p.slug, p]))

export function getVisitPlace(slug: string | undefined): VisitPlace | null {
  if (!slug) return null
  return bySlug.get(slug) ?? null
}

export function getAllVisitSlugs(): string[] {
  return visitPlaces.map((p) => p.slug)
}
