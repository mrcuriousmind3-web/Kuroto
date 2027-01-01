<script setup>
import { onMounted, computed } from 'vue'
import { useAuth } from '~/composables/useAuth'
import { useThemeMode } from '~/composables/useThemeMode'

const route = useRoute()
const config = useRuntimeConfig()
const canonicalBase = String(config.public.siteUrl || 'https://kuroto.pages.dev').replace(/\/+$/, '')

onMounted(() => {
  useAuth().init()
  useThemeMode().initThemeMode()
  if (typeof document !== 'undefined') {
    document.documentElement.removeAttribute('data-season')
  }
  try {
    window.open = () => null
  } catch {}

  let lastAutoNextKey = ''
  let lastSkippedIntroKey = ''
  let lastSkippedOutroKey = ''
  window.addEventListener('message', (e) => {
    if (e.data?.source !== 'anikage-player' || e.data?.type !== 'time') return
    const { currentTime, duration, intro, outro } = e.data
    if (typeof currentTime !== 'number') return
    try {
      const prefs = JSON.parse(window.localStorage.getItem('kuroto:player-prefs') || '{}')
      const iframe = document.querySelector('iframe')
      const key = window.location.pathname
      if (prefs.autoSkipIntro && intro?.end && currentTime >= (intro.start || 0) && currentTime < intro.end - 1 && lastSkippedIntroKey !== key) {
        lastSkippedIntroKey = key
        iframe?.contentWindow?.postMessage({ source: 'anikage-player-host', type: 'seek', time: intro.end }, '*')
      }
      if ((prefs.autoSkip || prefs.skipOutro) && outro?.start && currentTime >= outro.start && currentTime < (outro.end || duration || 99999) - 1 && lastSkippedOutroKey !== key) {
        lastSkippedOutroKey = key
        iframe?.contentWindow?.postMessage({ source: 'anikage-player-host', type: 'seek', time: outro.end || duration }, '*')
      }
      if (prefs.autoNext !== false && duration > 60 && currentTime >= duration - 1.5 && lastAutoNextKey !== key) {
        lastAutoNextKey = key
        window.postMessage({ source: 'anikage-player', type: 'ended', currentTime, duration }, '*')
      }
    } catch {}
  })
})

const { progress, isLoading } = useLoadingIndicator()
const customProgress = computed(() => Math.min(100, progress.value * 1.35))

const pageTitle = computed(() => {
  if (route.path === '/') return 'Kuroto — Free Anime Streaming & Manga Reader'
  if (route.path === '/anime') return 'Anime — Watch Free on Kuroto'
  if (route.path === '/manga') return 'Manga — Read Free on Kuroto'
  const names = {
    '/home': 'Home', '/chat': 'Friends & Chat', '/profile': 'Profile Studio',
    '/watchlist': 'Watchlist', '/settings': 'Settings',
    '/search': 'Search Anime', '/schedule': 'Airing Schedule', '/continue-watching': 'Continue Watching',
    '/continue-reading': 'Continue Reading', '/terms': 'Terms', '/privacy': 'Privacy', '/source': 'Source Code'
  }
  return `${names[route.path] || 'Kuroto'} — Kuroto`
})

const canonicalUrl = computed(() => {
  const path = route.path && route.path !== '/' ? route.path : ''
  return `${canonicalBase}${path}`
})

const isPrivateRoute = computed(() =>
  route.path === '/callback' || route.path === '/settings' || route.path === '/watchlist'
)

useHead(() => ({
  title: pageTitle.value,
  titleTemplate: '%s',
  link: [{ rel: 'canonical', href: canonicalUrl.value }],
  meta: [
    { property: 'og:url', content: canonicalUrl.value },
    ...(isPrivateRoute.value ? [{ name: 'robots', content: 'noindex, nofollow' }] : [])
  ]
}))
</script>

<template>
  <div>
    <div
      v-if="isLoading"
      class="fixed top-0 right-0 left-0 z-[70] h-1 bg-gray-200/10 c-1fpe2v8"
    >
      <div
        class="h-full bg-gradient-to-r from-primary to-primary/80 transition-all duration-150 ease-out c-1fpe2v8"
        :style="{ width: `${customProgress}%` }"
      ></div>
    </div>

    <NuxtLoadingIndicator
      color="#ef4444"
      :height="1"
      :throttle="0"
      class="loading-progress c-ow202j z-[9999]"
    />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <AuthModal />
    <KurotoExtrasHud />
  </div>
</template>

<style>
html, body {
  overflow-x: hidden;
  width: 100%;
  margin: 0;
  padding: 0;
}

*, *::before, *::after {
  box-sizing: border-box;
}
</style>
