/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { moduleEditor } from './scripts/module-editor/plugin.ts'

export default defineConfig({
  plugins: [
    react(),
    // Dev only: visual module text editor at /__dev/edit-modules (not in builds).
    moduleEditor(),
    VitePWA({
      // 'prompt': a new build never silently swaps under the user; UpdatePrompt asks first.
      registerType: 'prompt',
      // Shell only: precache build assets. No runtime caching of Supabase or protected content.
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,jpg,webp,woff2}'],
        navigateFallback: 'index.html',
      },
      manifest: {
        name: 'Back to Base-ics',
        short_name: 'Back to Base-ics',
        description: 'Makeup guide for deeper skin tones',
        lang: 'en',
        display: 'standalone',
        start_url: '/',
        scope: '/',
        background_color: '#fbf8f5',
        theme_color: '#ffffff',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  // Dev: always serve on the LAN at a fixed port so the phone link never changes.
  server: { host: true, port: 5173, strictPort: true },
  test: { environment: 'jsdom', include: ['__tests__/**/*.test.{ts,tsx}'] },
})
