import tailwindcss from '@tailwindcss/vite'

const isCloudflareTarget = Boolean(
  process.env.NITRO_PRESET === 'cloudflare_module' ||
  process.env.CLOUDFLARE_WORKERS ||
  process.env.CF_PAGES
)

const prePaintThemeScript = `(function(){try{var html=document.documentElement;var saved=localStorage.getItem('kuroto:theme-mode');var mode=(saved==='light'||saved==='dark')?saved:(window.matchMedia&&window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');html.classList.remove('dark','light');html.classList.add(mode);html.style.colorScheme=mode;var s=localStorage.getItem('kuroto:season-mode')||'auto';if(s==='off'){html.setAttribute('data-season','off');}else if(s!=='auto'){html.setAttribute('data-season',s);}else{var n=new Date(),m=n.getMonth()+1,d=n.getDate(),res='autumn';if(m===12&&d>=15)res='christmas';else if(m===12||m<=2)res='winter';else if(m>=3&&m<=5)res='spring';else if(m>=6&&(m<8||d<20))res='summer';else if((m===8&&d>=20)||(m===9&&d<=15))res='back-to-school';html.setAttribute('data-season',res);}}catch(e){}})();`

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
      script: [
        { innerHTML: prePaintThemeScript }
      ],
      meta: [
        { name: 'theme-color', content: '#0b0b0f' },
        { name: 'application-name', content: 'Kuroto' },
        { name: 'apple-mobile-web-app-title', content: 'Kuroto' },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'default' },
        { name: 'keywords', content: 'kuroto, watch anime free, ad-free anime streaming, anime sub dub, read manga online, anilist sync, android tv anime app' },
        { name: 'description', content: 'Watch free HD anime (Sub & Dub) and read manga online on Kuroto with zero ads, Apple-crafted Dark & Light glass UI, profiles & live chat, Android & Android TV apps.' },
        { property: 'og:site_name', content: 'Kuroto' },
        { property: 'og:type', content: 'website' },
        { property: 'og:url', content: 'https://kuroto.vercel.app' },
        { property: 'og:title', content: 'Kuroto — Ad-Free HD Anime Streaming & Manga Reader' },
        { property: 'og:description', content: 'Watch free HD anime (Sub & Dub) and read manga online on Kuroto with zero ads, Apple-crafted Dark & Light glass UI, profiles & live chat.' },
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
