import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [
        'favicon.ico',
        'icons/icon-192x192.png',
        'icons/icon-512x512.png',
        'icons/apple-touch-icon.png',
        'model/model.json',
        'model/metadata.json',
        'model/weights.bin',
      ],
      manifest: {
<<<<<<< HEAD
        name: 'RootFacts',
        short_name: 'RootFacts',
        description: 'Asisten AI untuk mengenali sayuran dan membuat fun fact unik.',
        theme_color: '#10b981',
        background_color: '#ffffff',
        display: 'standalone',
        orientation: 'portrait',
        scope: '/',
        start_url: '/',
        lang: 'id',
=======
        name: 'Root Fact App',
        short_name: 'RootFacts',
        description: 'Offline-first local AI app for vegetable recognition and fun facts.',
        theme_color: '#13b981',
        background_color: '#edf7f0',
        display: 'standalone',
        orientation: 'portrait-primary',
        start_url: '/',
        scope: '/',
>>>>>>> 487b9024 (Update All)
        icons: [
          {
            src: '/icons/icon-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/icons/icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
<<<<<<< HEAD
          },
          {
            src: '/icons/icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
=======
            purpose: 'any maskable',
>>>>>>> 487b9024 (Update All)
          },
        ],
      },
      workbox: {
<<<<<<< HEAD
        maximumFileSizeToCacheInBytes: 30 * 1024 * 1024,
        globPatterns: ['**/*.{js,css,html,ico,png,svg,json,bin,wasm}'],
        navigateFallback: '/index.html',
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.(?:googleapis|gstatic)\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: {
                maxEntries: 20,
=======
        cleanupOutdatedCaches: true,
        navigateFallback: '/index.html',
        globPatterns: ['**/*.{js,css,html,ico,png,svg,json,bin,wasm,mjs}'],
        maximumFileSizeToCacheInBytes: 30 * 1024 * 1024,
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/cdn\.jsdelivr\.net\/npm\/@tensorflow\/tfjs@4\.22\.0\/dist\/tf\.min\.js$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'tfjs-cdn-v4-22',
              expiration: {
                maxEntries: 1,
>>>>>>> 487b9024 (Update All)
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
            },
          },
          {
<<<<<<< HEAD
            urlPattern: /^https:\/\/huggingface\.co\/.*/i,
=======
            urlPattern: ({ url }) => url.origin === 'https://huggingface.co',
>>>>>>> 487b9024 (Update All)
            handler: 'CacheFirst',
            options: {
              cacheName: 'transformers-model-cache',
              expiration: {
                maxEntries: 80,
<<<<<<< HEAD
                maxAgeSeconds: 60 * 60 * 24 * 30,
=======
                maxAgeSeconds: 60 * 60 * 24 * 365,
>>>>>>> 487b9024 (Update All)
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
<<<<<<< HEAD
=======
          {
            urlPattern: ({ url }) => url.pathname.includes('onnxruntime') || url.pathname.endsWith('.wasm'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'onnx-runtime-cache',
              expiration: {
                maxEntries: 24,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
            },
          },
>>>>>>> 487b9024 (Update All)
        ],
      },
      devOptions: {
        enabled: true,
      },
    }),
  ],
  server: {
    port: 3001,
<<<<<<< HEAD
    host: true
  }
=======
    host: true,
  },
>>>>>>> 487b9024 (Update All)
});
