import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
const apiProxy = process.env.VITE_DEV_API_PROXY

export default defineConfig({
  plugins: [react()],
  /** Expose Vercel build metadata to the client bundle for Sentry (not prefixed with VITE_ by default). */
  define: {
    'import.meta.env.VITE_APP_RELEASE': JSON.stringify(
      process.env.VERCEL_GIT_COMMIT_SHA || '',
    ),
    'import.meta.env.VITE_VERCEL_ENV': JSON.stringify(
      process.env.VERCEL_ENV || '',
    ),
  },
  server: apiProxy
    ? {
        proxy: {
          '/api': { target: apiProxy, changeOrigin: true },
        },
      }
    : undefined,
})
