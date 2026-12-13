<script setup>
import { onMounted, computed } from 'vue'
import { useAuth } from '~/composables/useAuth'
const route = useRoute()
onMounted(() => {
  useAuth().init()
  try {
    window.open = () => null
  } catch {}
})

const { progress, isLoading } = useLoadingIndicator()
const customProgress = computed(() => Math.min(100, progress.value * 1.35))

const pageTitle = computed(() => {
  if (route.path === '/') return 'Kuroto — Stream Anime Free Online'
  if (route.path === '/anime') return 'Anime - Watch Free on Kuroto'
  if (route.path === '/manga') return 'Manga - Read Free on Kuroto'
  const names = {
    '/home': 'Home', '/watchlist': 'Watchlist', '/settings': 'Settings',
    '/search': 'Search', '/schedule': 'Schedule', '/continue-watching': 'Continue Watching',
    '/continue-reading': 'Continue Reading', '/terms': 'Terms', '/privacy': 'Privacy', '/source': 'Source Code'
  }
  return `${names[route.path] || 'Kuroto'} - Kuroto`
})
useHead(() => ({ title: pageTitle.value, titleTemplate: '%s' }))
</script>

<template>
  <div>
    <div
      v-if="isLoading"
      class="fixed top-0 right-0 left-0 z-[70] h-1 bg-gray-200/10 c-1fpe2v8"
    >
      <div
        class="h-full bg-gradient-to-r from-primary to-primary/80 shadow-lg shadow-primary/30 transition-all duration-150 ease-out c-1fpe2v8"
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
  </div>
</template>

<style>
html, body {
  overflow-x: hidden;
  width: 100%;
  margin: 0;
  padding: 0;
  background-color: #000;
}

*, *::before, *::after {
  box-sizing: border-box;
}
</style>
