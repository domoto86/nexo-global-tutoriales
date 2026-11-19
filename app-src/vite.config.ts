import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// Se publica en https://domoto86.github.io/nexo-global-tutoriales/app/
export default defineConfig({
  base: './',
  build: { outDir: '../app', emptyOutDir: true },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'Nexo Global · Mi camino',
        short_name: 'Nexo Camino',
        description: 'Abre tu cuenta en Nexo Global paso a paso, con tu líder a un toque.',
        lang: 'es',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#07110b',
        theme_color: '#07110b',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: { navigateFallback: 'index.html', globPatterns: ['**/*.{js,css,html,svg,png}'] },
    }),
  ],
})
