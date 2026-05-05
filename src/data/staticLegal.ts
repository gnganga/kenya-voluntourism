export const staticLegalPages: Record<
  string,
  { title: string; body: string[] }
> = {
  privacy: {
    title: 'Privacy policy',
    body: [
      'We collect information you provide when you apply (name, email, phone, program preferences) to process placements and payments.',
      'Payments are processed by Stripe. We do not store full card numbers on our servers.',
      'We retain application records for operational and legal purposes; contact us to request export or deletion where applicable.',
      'Analytics, if enabled after you consent, may use aggregated usage data to improve the site.',
    ],
  },
  terms: {
    title: 'Terms of service',
    body: [
      'Program descriptions, fees, and dates may change; confirmed bookings follow the confirmation email and invoice.',
      'Volunteers must meet eligibility requirements including safeguarding checks for childcare and teaching placements.',
      'Travel insurance is strongly recommended; coverage is your responsibility unless separately purchased through us.',
      'Disputes are governed by the laws applicable to the operating entity stated on your invoice.',
    ],
  },
  cookies: {
    title: 'Cookie notice',
    body: [
      'Essential cookies support login (when enabled), checkout, and security.',
      'If you accept analytics, we may load third-party scripts such as Google Analytics to understand traffic patterns.',
      'You can change your mind anytime by clearing site data or using the banner when it reappears after clearing.',
    ],
  },
}
