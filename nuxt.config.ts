import tailwindcss from '@tailwindcss/vite'

const isCloudflareTarget = Boolean(
  process.env.NITRO_PRESET === 'cloudflare_module' ||
  process.env.CLOUDFLARE_WORKERS ||
  process.env.CF_PAGES
)

export default defineNuxtConfig({
  css: [
    '@/assets/css/styles.css'
  ],

  vite: {
    plugins: [tailwindcss()]
  },

  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  ...(isCloudflareTarget
    ? {
        nitro: {
          preset: 'cloudflare_module',
          cloudflare: {
            deployConfig: true,
            nodeCompat: true
          }
        }
      }
    : {}),

  app: {
    head: {
      htmlAttrs: { class: 'dark', lang: 'en' },
      title: 'Kuroto — Ad-Free HD Anime Streaming & Manga Reader',
      titleTemplate: '%s | Kuroto',
      meta: [
        { name: 'theme-color', content: '#dc2626' },
        { name: 'application-name', content: 'Kuroto' },
        { name: 'apple-mobile-web-app-title', content: 'Kuroto' },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' },
        { name: 'keywords', content: 'kuroto, watch anime free, ad-free anime streaming, anime sub dub, read manga online, anilist sync, android tv anime app' },
        { name: 'description', content: 'Watch free HD anime (Sub & Dub) and read manga online on Kuroto with zero ads, Liquid Crimson Glass UI, Discord-style profiles & live chat, Android & Android TV apps.' },
        { property: 'og:site_name', content: 'Kuroto' },
        { property: 'og:type', content: 'website' },
        { property: 'og:url', content: 'https://kuroto.vercel.app' },
        { property: 'og:title', content: 'Kuroto — Ad-Free HD Anime Streaming & Manga Reader' },
        { property: 'og:description', content: 'Watch free HD anime (Sub & Dub) and read manga online on Kuroto with zero ads, Liquid Crimson Glass UI, Discord-style profiles & live chat.' },
        { property: 'og:image', content: '/og.svg' },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: 'Kuroto — Ad-Free HD Anime & Manga' },
        { name: 'twitter:image', content: '/og.svg' }
      ],
      link: [
        { rel: 'icon', type: 'image/png', sizes: '192x192', href: '/api/icon/192.png' },
        { rel: 'icon', type: 'image/png', sizes: '512x512', href: '/api/icon/512.png' },
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/api/icon/180.png' },
        { rel: 'manifest', href: '/manifest.webmanifest' }
      ]
    }
  },

  runtimeConfig: {
    anilistClientSecret: process.env.ANILIST_CLIENT_SECRET || '',
    public: {
      anilistClientId: process.env.ANILIST_CLIENT_ID || '',
      anilistRedirectUri: process.env.ANILIST_REDIRECT_URI || '',
      mangaVaultApiBase: process.env.MANGA_VAULT_API_BASE || '/api/manga',
      proxyApiBase: process.env.PROXY_API_BASE || '/api',
      restatusUrl: process.env.RESTATUS_URL || 'https://github.com/mrcuriousmind3-web/Kuroto',
      cloudflareUrl: process.env.CLOUDFLARE_MIRROR_URL || 'https://kuroto.mrcuriousmind3.workers.dev',
      flixCloudMapUrl: process.env.FLIXCLOUDMAP_URL || '',
    }
  }
})
