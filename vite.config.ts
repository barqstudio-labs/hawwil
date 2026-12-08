import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        globPatterns: ['**/*'],
      },
      includeAssets: ['**/*'],
      manifest: {
        lang: 'ar',
        dir: 'rtl',
        start_url: '/hawwil/',
        scope: '/hawwil/',
        name: 'حوّل',
        short_name: 'حوّل',
        description: 'محوّل وحدات وعملات بالعربي، بيشتغل أوفلاين',
        theme_color: '#0f5c4a',
        background_color: '#0f5c4a',
        display: 'standalone',
        shortcuts: [{
          name: 'تحويل العملات',
          short_name: 'تحويل العملات',
          url: '?conversion=currency&from=USD&to=EGP',
          icons: [
            {
              src: 'pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
            },
            {
              src: 'pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
            },
          ],
        }],
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
          },
        ],
      },
    }),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (!id.includes('node_modules')) return
          if (id.includes('react-dom') || id.includes('react/') || id.includes('/react')) return 'react'
          if (id.includes('i18next')) return 'i18n'
          return 'vendor'
        },
      },
    },
  },
  define: {
    '__APP_VERSION__': JSON.stringify(process.env.npm_package_version),
  },
  base: '/hawwil/',
  resolve: {
    alias: {
      '@': '/src',
    },
  },
})
