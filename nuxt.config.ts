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
      htmlAttrs: { class: 'dark' },
      title: 'Kuroto — Stream Anime Free Online',
      titleTemplate: '%s | Kuroto',
      meta: [
        { name: 'theme-color', content: '#dc2626' },
        { name: 'description', content: 'Watch free anime and read manga online in HD on Kuroto — crimson & black interface, zero ads, built-in streaming APIs.' },
        { property: 'og:site_name', content: 'Kuroto' },
        { property: 'og:type', content: 'website' },
        { property: 'og:title', content: 'Kuroto — Stream Anime Free Online' },
        { property: 'og:description', content: 'Watch free anime and read manga online in HD on Kuroto — crimson & black interface, zero ads, built-in streaming APIs.' },
        { property: 'og:image', content: '/og.svg' },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:image', content: '/og.svg' }
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'apple-touch-icon', href: '/favicon.svg' }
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
