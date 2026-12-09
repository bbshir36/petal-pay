import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { config } from './src/config/appConfig.js'
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        chunkFileNames: (chunk) =>
          chunk.name === 'Pages'
            ? 'private/[name]-[hash].js'
            : 'assets/[name]-[hash].js',
      },
    },
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        globIgnores: ['private/**'],
        navigateFallbackDenylist: [/^\/api\//],
        globPatterns: ['**/*.{js,css,html,svg,png,json,webmanifest}'],
      },
      manifest: {
        name: config.brand.name,
        short_name: config.brand.shortName,
        start_url: '/',
        display: 'standalone',
        theme_color: config.theme.header,
        background_color: config.theme.page,
        icons: [192, 512].map((s) => ({
          src: '/icons/icon-' + s + '.png',
          sizes: s + 'x' + s,
          type: 'image/png',
        })),
      },
    }),
    {
      name: 'branding',
      transformIndexHtml: (html) =>
        html
          .replaceAll('BRAND_NAME', config.brand.name)
          .replaceAll('HEADER_COLOR', config.theme.header),
    },
  ],
})
