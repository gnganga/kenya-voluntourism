import { SITE_NAME } from '../../shared/siteBrand'

export async function sendResendEmail(
  to: string,
  subject: string,
  text: string,
): Promise<boolean> {
  const key = process.env.RESEND_API_KEY
  if (!key) return false
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from:
        process.env.RESEND_FROM ||
        `${SITE_NAME} <onboarding@resend.dev>`,
      to: [to],
      subject,
      text,
    }),
  })
  return res.ok
}

export function formatDonationReceiptText(params: {
  amountLabel: string
  purposeLine: string
  donorName?: string | null
}): string {
  const greeting = params.donorName?.trim()
    ? `Dear ${params.donorName.trim()},`
    : 'Dear supporter,'
  return `${greeting}

Thank you for your ${params.amountLabel} gift to ${SITE_NAME}.

Designation: ${params.purposeLine}

Your contribution is separate from volunteer program fees and helps fund community-led projects, safeguarding, and partner resilience.

With gratitude,
${SITE_NAME}
`
}
