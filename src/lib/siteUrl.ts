export function getSiteUrl(): string {
  return (import.meta.env.VITE_PUBLIC_SITE_URL || '').replace(/\/$/, '')
}
