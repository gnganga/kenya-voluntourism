export async function getPayPalContext(): Promise<{
  token: string
  base: string
} | null> {
  const id = process.env.PAYPAL_CLIENT_ID
  const secret = process.env.PAYPAL_CLIENT_SECRET
  const base =
    process.env.PAYPAL_API_BASE || 'https://api-m.sandbox.paypal.com'
  if (!id || !secret) return null
  const auth = Buffer.from(`${id}:${secret}`).toString('base64')
  const res = await fetch(`${base}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  })
  if (!res.ok) {
    console.error('PayPal token', await res.text())
    return null
  }
  const data = (await res.json()) as { access_token: string }
  return { token: data.access_token, base }
}
