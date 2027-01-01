import tailwindcss from '@tailwindcss/vite'

const isCloudflareTarget = Boolean(
  process.env.NITRO_PRESET === 'cloudflare_module' ||
  process.env.CLOUDFLARE_WORKERS ||
  process.env.CF_PAGES
)

const PRIMARY_URL = (process.env.KUROTO_PRIMARY_URL || 'https://kuroto.pages.dev').replace(/\/+$/, '')
const BACKUP_URLS = [
  'https://kuroto.pages.dev',
  'https://kuroto-ani.pages.dev'
]

const jsonLdSchema = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Kuroto',
  alternateName: ['Kuroto Anime', 'Kuroto Manga'],
  url: PRIMARY_URL,
  description: 'Watch free HD anime (Sub & Dub) and read manga on Kuroto — lightweight, fast on older devices, with AniList sync and airing schedules.',
  potentialAction: {
    '@type': 'SearchAction',
    target: `${PRIMARY_URL}/search?q={search_term_string}`,
    'query-input': 'required name=search_term_string'
  }
})

const prePaintThemeScript = `(function(){try{var html=document.documentElement;var saved=localStorage.getItem('kuroto:theme-mode');var mode=(saved==='light'||saved==='dark')?saved:(window.matchMedia&&window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');html.classList.remove('dark','light');html.classList.add(mode);html.removeAttribute('data-season');html.style.colorScheme=mode;}catch(e){}})();`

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
      htmlAttrs: { lang: 'en' },
      title: 'Kuroto — Free Anime Streaming & Manga Reader',
      titleTemplate: '%s',
      script: [
        { innerHTML: prePaintThemeScript },
        { type: 'application/ld+json', innerHTML: jsonLdSchema }
      ],
      meta: [
        { name: 'google-site-verification', content: 'FSUWOqGqCMHTGRzcEGbLHiscYFCcILSe1eu13NF-aO8' },
        { name: 'robots', content: 'index, follow, max-image-preview:large' },
        { name: 'theme-color', content: '#0d0d0d' },
        { name: 'application-name', content: 'Kuroto' },
        { name: 'apple-mobile-web-app-title', content: 'Kuroto' },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'default' },
        { name: 'description', content: 'Watch free HD anime (Sub & Dub) and read manga on Kuroto. Lightweight, ad-free, fast on older devices, with AniList sync and live airing schedules.' },
        { property: 'og:site_name', content: 'Kuroto' },
        { property: 'og:type', content: 'website' },
        { property: 'og:url', content: PRIMARY_URL },
        { property: 'og:title', content: 'Kuroto — Free Anime Streaming & Manga Reader' },
        { property: 'og:description', content: 'Watch free HD anime (Sub & Dub) and read manga on Kuroto. Lightweight, ad-free, fast on older devices, with AniList sync and live airing schedules.' },
        { property: 'og:image', content: `${PRIMARY_URL}/api/icon/512.png` },
        { name: 'twitter:card', content: 'summary' },
        { name: 'twitter:title', content: 'Kuroto — Free Anime & Manga' },
        { name: 'twitter:description', content: 'Lightweight, ad-free HD anime streaming (Sub & Dub) and manga reader with AniList sync.' },
        { name: 'twitter:image', content: `${PRIMARY_URL}/api/icon/512.png` }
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
      siteUrl: PRIMARY_URL,
      anilistClientId: process.env.ANILIST_CLIENT_ID || '',
      anilistRedirectUri: process.env.ANILIST_REDIRECT_URI || '',
      mangaVaultApiBase: process.env.MANGA_VAULT_API_BASE || '/api/manga',
      proxyApiBase: process.env.PROXY_API_BASE || '/api',
      restatusUrl: process.env.RESTATUS_URL || 'https://github.com/mrcuriousmind3-web/Kuroto',
      cloudflareUrl: process.env.CLOUDFLARE_MIRROR_URL || PRIMARY_URL,
      backupUrls: BACKUP_URLS,
      flixCloudMapUrl: process.env.FLIXCLOUDMAP_URL || '',
    }
  }
})
