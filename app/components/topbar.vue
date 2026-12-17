<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import QuickSearchModal from './quicksearch.vue'
import AvatarWithDecoration from './AvatarWithDecoration.vue'
import DiscordProfileCard from './DiscordProfileCard.vue'
import { useAuth } from '~/composables/useAuth'
import { useProfile } from '~/composables/useProfile'
import { useWatchlist } from '~/composables/useWatchlist'
import { useAniListClient } from '~/composables/useAniListClient'
import { useThemeMode } from '~/composables/useThemeMode'
import { useSeasonEffects } from '~/composables/useSeasonEffects'

const { user, loggedIn, anilistConnected, openLoginModal, logout, init } = useAuth()
const { profile, effectiveName, effectiveAvatar } = useProfile()
const { fetchNotifications } = useAniListClient()
const { themeMode, toggleThemeMode, initThemeMode } = useThemeMode()
const { activeSeason, activeMeta, cycleSeasonMode, initSeasonMode } = useSeasonEffects()
const restatusUrl = useRuntimeConfig().public.restatusUrl || 'https://github.com/mrcuriousmind3-web/Kuroto'
const router = useRouter()

const isMenuOpen = ref(false)
const isProfileOpen = ref(false)
const isNotificationOpen = ref(false)
const scrollRatio = ref(0)
const isSearchOpen = ref(false)
const rollingRandom = ref(false)

const navigationMenuRef = ref(null)
const profileMenuRef = ref(null)
const notificationMenuRef = ref(null)

const handleScroll = () => {
  scrollRatio.value = Math.min(window.scrollY / 250, 1)
}

const handleKeydown = (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key === 's') {
    e.preventDefault()
    isSearchOpen.value = !isSearchOpen.value
  }
}

const handleClickOutside = (event) => {
  if (isMenuOpen.value && navigationMenuRef.value && !navigationMenuRef.value.contains(event.target)) {
    isMenuOpen.value = false
  }
  if (isProfileOpen.value && profileMenuRef.value && !profileMenuRef.value.contains(event.target)) {
    isProfileOpen.value = false
  }
  if (isNotificationOpen.value && notificationMenuRef.value && !notificationMenuRef.value.contains(event.target)) {
    isNotificationOpen.value = false
  }
}

const handleSignOut = async () => {
  await logout()
  isProfileOpen.value = false
}

const goToRandomAnime = async () => {
  if (rollingRandom.value) return
  rollingRandom.value = true
  try {
    const res = await $fetch('/api/random')
    if (res?.id) {
      router.push(`/anime/${res.id}`)
    }
  } catch {} finally {
    rollingRandom.value = false
  }
}

const openPowerTools = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('kuroto:open-shortcuts'))
  }
  isMenuOpen.value = false
  isProfileOpen.value = false
}

const { hydrateRemote } = useWatchlist()
const notifications = ref([])
const loadingNotifications = ref(false)

const loadNotifications = async () => {
  if (!anilistConnected.value || loadingNotifications.value) return
  loadingNotifications.value = true
  try {
    notifications.value = await fetchNotifications()
  } catch (err) {
    console.error('Failed to load notifications', err)
  } finally {
    loadingNotifications.value = false
  }
}

watch(anilistConnected, (isConnected) => {
  hydrateRemote()
  if (isConnected) loadNotifications()
}, { immediate: true })

const timeAgo = (timestamp) => {
  if (!timestamp) return ''
  const seconds = Math.floor((new Date() - timestamp * 1000) / 1000)
  let interval = seconds / 31536000
  if (interval > 1) return Math.floor(interval) + ' years ago'
  interval = seconds / 2592000
  if (interval > 1) return Math.floor(interval) + ' months ago'
  interval = seconds / 86400
  if (interval > 1) return Math.floor(interval) + ' days ago'
  interval = seconds / 3600
  if (interval > 1) return Math.floor(interval) + ' hours ago'
  interval = seconds / 60
  if (interval > 1) return Math.floor(interval) + ' minutes ago'
  return Math.floor(seconds) + ' seconds ago'
}

onMounted(() => {
  init()
  initThemeMode()
  initSeasonMode()
  hydrateRemote()
  window.addEventListener('scroll', handleScroll)
  window.addEventListener('keydown', handleKeydown)
  window.addEventListener('click', handleClickOutside)
  handleScroll()
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  window.removeEventListener('keydown', handleKeydown)
  window.removeEventListener('click', handleClickOutside)
})
</script>

<template>
  <header
    class="fixed top-0 left-0 right-0 z-[9999] border-b c-ow202j"
    :style="{
      backgroundColor: themeMode === 'light'
        ? `rgba(255, 255, 255, ${Math.max(0.45, scrollRatio * 0.78)})`
        : `rgba(10, 10, 16, ${Math.max(0.32, scrollRatio * 0.68)})`,
      borderColor: themeMode === 'light'
        ? `rgba(220, 38, 38, ${0.12 + scrollRatio * 0.1})`
        : `rgba(255, 255, 255, ${0.09 + scrollRatio * 0.08})`,
      backdropFilter: `blur(${18 + scrollRatio * 18}px) saturate(175%)`,
      webkitBackdropFilter: `blur(${18 + scrollRatio * 18}px) saturate(175%)`
    }"
  >
    <div class="relative z-10 flex w-full items-center justify-between px-4 py-3 sm:px-6 c-ow202j">
      <div class="flex items-center gap-2 sm:gap-3 lg:gap-3 c-ow202j">
        <div ref="navigationMenuRef" class="relative shrink-0 c-ow202j">
          <button
            @click="isMenuOpen = !isMenuOpen"
            aria-label="Navigation menu"
            class="hud-menu-btn c-ow202j"
            :class="{ 'is-open': isMenuOpen }"
            :aria-expanded="isMenuOpen"
          >
            <span class="hud-glyph c-ow202j" :class="{ 'is-open': isMenuOpen }">
              <span class="c-ow202j"></span>
              <span class="c-ow202j"></span>
              <span class="c-ow202j"></span>
            </span>
          </button>

          <div v-show="isMenuOpen" class="hud-menu c-ow202j">
            <span class="hud-menu-hatch c-ow202j" aria-hidden="true"></span>
            <span class="hud-menu-arc c-ow202j" aria-hidden="true"></span>

            <div class="hud-menu-head lg:hidden c-ow202j">
              <span class="hud-menu-seam c-ow202j" aria-hidden="true"></span>
              <span class="hud-menu-head-text c-ow202j">Browse</span>
              <span class="hud-menu-ruler c-ow202j" aria-hidden="true"></span>
            </div>

            <nav class="hud-menu-group lg:hidden c-ow202j" @click="isMenuOpen = false">
              <NuxtLink to="/home" active-class="is-active" class="hud-menu-item c-ow202j">
                <span class="hud-menu-icon c-ow202j">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="lucide-icon lucide lucide-house size-4"><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"></path><path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path></svg>
                </span>
                <span class="hud-menu-label c-ow202j">Home</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="lucide-icon lucide lucide-chevron-right hud-menu-chev size-3.5"><path d="m9 18 6-6-6-6"></path></svg>
              </NuxtLink>
              <NuxtLink to="/search" active-class="is-active" class="hud-menu-item c-ow202j">
                <span class="hud-menu-icon c-ow202j">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="lucide-icon lucide lucide-search size-4"><path d="m21 21-4.34-4.34"></path><circle cx="11" cy="11" r="8"></circle></svg>
                </span>
                <span class="hud-menu-label c-ow202j">Search</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="lucide-icon lucide lucide-chevron-right hud-menu-chev size-3.5"><path d="m9 18 6-6-6-6"></path></svg>
              </NuxtLink>
              <NuxtLink to="/schedule" active-class="is-active" class="hud-menu-item c-ow202j">
                <span class="hud-menu-icon c-ow202j">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="lucide-icon lucide lucide-calendar size-4"><path d="M8 2v4"></path><path d="M16 2v4"></path><rect width="18" height="18" x="3" y="4" rx="2"></rect><path d="M3 10h18"></path></svg>
                </span>
                <span class="hud-menu-label c-ow202j">Schedule</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="lucide-icon lucide lucide-chevron-right hud-menu-chev size-3.5"><path d="m9 18 6-6-6-6"></path></svg>
              </NuxtLink>
              <NuxtLink to="/manga" active-class="is-active" class="hud-menu-item c-ow202j">
                <span class="hud-menu-icon c-ow202j">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="lucide-icon lucide lucide-library-big size-5"><rect width="8" height="18" x="3" y="3" rx="1"></rect><path d="M7 3v18"></path><path d="M20.4 18.9c.2.5-.1 1.1-.6 1.3l-1.9.7c-.5.2-1.1-.1-1.3-.6L11.1 5.1c-.2-.5.1-1.1.6-1.3l1.9-.7c.5-.2 1.1.1 1.3.6Z"></path></svg>
                </span>
                <span class="hud-menu-label c-ow202j">Manga</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="lucide-icon lucide lucide-chevron-right hud-menu-chev size-3.5"><path d="m9 18 6-6-6-6"></path></svg>
              </NuxtLink>
            </nav>

            <div class="hud-menu-head c-ow202j">
              <span class="hud-menu-seam c-ow202j" aria-hidden="true"></span>
              <span class="hud-menu-head-text c-ow202j">Social, Effects &amp; More</span>
              <span class="hud-menu-ruler c-ow202j" aria-hidden="true"></span>
            </div>

            <nav class="hud-menu-group c-ow202j" @click="isMenuOpen = false">
              <NuxtLink to="/chat" active-class="is-active" class="hud-menu-item c-ow202j">
                <span class="hud-menu-icon c-ow202j">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="lucide-icon lucide lucide-message-circle size-4"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"></path></svg>
                </span>
                <span class="hud-menu-label c-ow202j">Friends &amp; Chat</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="lucide-icon lucide lucide-chevron-right hud-menu-chev size-3.5"><path d="m9 18 6-6-6-6"></path></svg>
              </NuxtLink>
              <NuxtLink to="/profile" active-class="is-active" class="hud-menu-item c-ow202j">
                <span class="hud-menu-icon c-ow202j">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="lucide-icon lucide lucide-sparkles size-4"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"></path></svg>
                </span>
                <span class="hud-menu-label c-ow202j">Profile Studio</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="lucide-icon lucide lucide-chevron-right hud-menu-chev size-3.5"><path d="m9 18 6-6-6-6"></path></svg>
              </NuxtLink>
              <button type="button" class="hud-menu-item c-ow202j w-full text-left" @click="toggleThemeMode">
                <span class="hud-menu-icon c-ow202j">{{ themeMode === 'light' ? '🌙' : '☀️' }}</span>
                <span class="hud-menu-label c-ow202j">{{ themeMode === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode' }}</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="lucide-icon lucide lucide-chevron-right hud-menu-chev size-3.5"><path d="m9 18 6-6-6-6"></path></svg>
              </button>
              <button type="button" class="hud-menu-item c-ow202j w-full text-left" @click="openPowerTools">
                <span class="hud-menu-icon c-ow202j">{{ activeMeta.icon }}</span>
                <span class="hud-menu-label c-ow202j">Seasons, Shortcuts &amp; Backup</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="lucide-icon lucide lucide-chevron-right hud-menu-chev size-3.5"><path d="m9 18 6-6-6-6"></path></svg>
              </button>
              <NuxtLink to="/watchlist" active-class="is-active" class="hud-menu-item c-ow202j">
                <span class="hud-menu-icon c-ow202j">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="lucide-icon lucide lucide-book-marked size-4"><path d="M10 2v8l3-3 3 3V2"></path><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"></path></svg>
                </span>
                <span class="hud-menu-label c-ow202j">Watchlist</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="lucide-icon lucide lucide-chevron-right hud-menu-chev size-3.5"><path d="m9 18 6-6-6-6"></path></svg>
              </NuxtLink>
              <NuxtLink to="/continue-watching" active-class="is-active" class="hud-menu-item c-ow202j">
                <span class="hud-menu-icon c-ow202j">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="lucide-icon lucide lucide-history size-4"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path><path d="M12 7v5l4 2"></path></svg>
                </span>
                <span class="hud-menu-label c-ow202j">Continue Watching</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="lucide-icon lucide lucide-chevron-right hud-menu-chev size-3.5"><path d="m9 18 6-6-6-6"></path></svg>
              </NuxtLink>
              <NuxtLink to="/continue-reading" active-class="is-active" class="hud-menu-item c-ow202j">
                <span class="hud-menu-icon c-ow202j">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="lucide-icon lucide lucide-book-open size-4"><path d="M12 7v14"></path><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"></path></svg>
                </span>
                <span class="hud-menu-label c-ow202j">Continue Reading</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="lucide-icon lucide lucide-chevron-right hud-menu-chev size-3.5"><path d="m9 18 6-6-6-6"></path></svg>
              </NuxtLink>
              <NuxtLink to="/settings" active-class="is-active" class="hud-menu-item c-ow202j">
                <span class="hud-menu-icon c-ow202j">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="lucide-icon lucide lucide-settings size-5"><path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"></path><circle cx="12" cy="12" r="3"></circle></svg>
                </span>
                <span class="hud-menu-label c-ow202j">Settings</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="lucide-icon lucide lucide-chevron-right hud-menu-chev size-3.5"><path d="m9 18 6-6-6-6"></path></svg>
              </NuxtLink>
              <a target="_blank" rel="noopener noreferrer" class="hud-menu-item c-ow202j" :href="restatusUrl">
                <span class="hud-menu-icon c-ow202j">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="lucide-icon lucide lucide-code size-4"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>
                </span>
                <span class="hud-menu-label c-ow202j">Source Code</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="lucide-icon lucide lucide-chevron-right hud-menu-chev size-3.5"><path d="m9 18 6-6-6-6"></path></svg>
              </a>
              <NuxtLink to="/" active-class="is-active" class="hud-menu-item c-ow202j">
                <span class="hud-menu-icon c-ow202j">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="lucide-icon lucide lucide-life-buoy size-4"><circle cx="12" cy="12" r="10"></circle><path d="m4.93 4.93 4.24 4.24"></path><path d="m14.83 9.17 4.24-4.24"></path><path d="m14.83 14.83 4.24 4.24"></path><path d="m9.17 14.83-4.24 4.24"></path><circle cx="12" cy="12" r="4"></circle></svg>
                </span>
                <span class="hud-menu-label c-ow202j">Lander</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="lucide-icon lucide lucide-chevron-right hud-menu-chev size-3.5"><path d="m9 18 6-6-6-6"></path></svg>
              </NuxtLink>
              <a target="_blank" rel="noopener noreferrer" class="hud-menu-item c-ow202j" href="/api/health">
                <span class="hud-menu-icon c-ow202j">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="lucide-icon lucide lucide-activity size-4"><path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"></path></svg>
                </span>
                <span class="hud-menu-label c-ow202j">API Status</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="lucide-icon lucide lucide-chevron-right hud-menu-chev size-3.5"><path d="m9 18 6-6-6-6"></path></svg>
              </a>
            </nav>
          </div>
        </div>

        <NuxtLink to="/home" class="group relative -mr-2 flex shrink-0 items-center lg:-ml-1 c-ow202j">
          <img src="/logo.svg" alt="Kuroto" class="h-10 w-auto transition-transform duration-300 group-hover:scale-102 sm:h-12 lg:h-14 c-ow202j">
          <!-- Cute Santa Christmas Cap on Bunny Girl Logo during Christmas -->
          <svg
            v-if="activeSeason === 'christmas'"
            viewBox="0 0 64 48"
            class="pointer-events-none absolute -top-2.5 -left-1 z-20 size-7 -rotate-12 drop-shadow-[0_2px_6px_rgba(220,38,38,0.7)] sm:size-8"
            aria-hidden="true"
          >
            <path d="M10 34 C14 14 34 6 50 16 C42 20 38 28 38 34 Z" fill="#dc2626" stroke="#991b1b" stroke-width="2"/>
            <rect x="6" y="31" width="36" height="8" rx="4" fill="#ffffff" stroke="#fecaca" stroke-width="1"/>
            <circle cx="52" cy="17" r="5.5" fill="#ffffff" stroke="#fecaca" stroke-width="1"/>
          </svg>
        </NuxtLink>

        <button
          @click="isSearchOpen = true"
          class="hidden min-w-[200px] items-center gap-3 rounded-2xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-left text-gray-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl transition-all duration-300 hover:border-primary/50 hover:bg-white/[0.1] hover:text-white sm:flex xl:min-w-[260px] c-ow202j"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="lucide-icon lucide lucide-search size-5 text-gray-400 transition-colors group-hover:text-primary"><path d="m21 21-4.34-4.34"></path><circle cx="11" cy="11" r="8"></circle></svg>
          <span class="text-base font-medium c-ow202j">Search anime...</span>
          <div class="ml-auto flex items-center gap-1 text-xs text-gray-400 c-ow202j">
            <kbd class="rounded border border-white/20 bg-white/10 px-2 py-1 text-xs font-medium c-ow202j">⌘</kbd>
            <kbd class="rounded border border-white/20 bg-white/10 px-2 py-1 text-xs font-medium c-ow202j">S</kbd>
          </div>
        </button>
      </div>

      <div class="flex items-center gap-1.5 sm:gap-2 c-ow202j">
        <button
          @click="isSearchOpen = true"
          class="group p-2 text-gray-400 transition-colors duration-300 hover:text-primary sm:hidden c-ow202j"
          aria-label="Search"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="lucide-icon lucide lucide-search size-5 transition-transform duration-300 group-hover:scale-110"><path d="m21 21-4.34-4.34"></path><circle cx="11" cy="11" r="8"></circle></svg>
        </button>

        <button
          type="button"
          class="kuroto-glass flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-bold transition-all hover:border-red-500/50"
          :title="`Season Effect: ${activeMeta.label} (Click to switch)`"
          @click="cycleSeasonMode"
        >
          <span>{{ activeMeta.icon }}</span>
          <span class="hidden xl:inline">{{ activeMeta.label }}</span>
        </button>

        <button
          type="button"
          class="kuroto-glass flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-bold transition-all hover:border-red-500/50"
          :title="themeMode === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'"
          @click="toggleThemeMode"
        >
          <span>{{ themeMode === 'light' ? '🌙' : '☀️' }}</span>
          <span class="hidden lg:inline">{{ themeMode === 'light' ? 'Dark' : 'Light' }}</span>
        </button>

        <button
          type="button"
          :disabled="rollingRandom"
          class="kuroto-glass flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-all hover:border-red-500/50 disabled:opacity-60"
          title="Random Anime Roulette"
          @click="goToRandomAnime"
        >
          <span>🎲</span>
          <span class="hidden md:inline">{{ rollingRandom ? 'Rolling...' : 'Random' }}</span>
        </button>

        <NuxtLink
          to="/chat"
          class="kuroto-glass flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-all hover:border-red-500/50"
          title="Discord Chat & Friends"
        >
          <span>💬</span>
          <span class="hidden sm:inline">Chat</span>
        </NuxtLink>

        <button
          type="button"
          class="kuroto-glass hidden items-center justify-center rounded-full px-2.5 py-1.5 text-xs font-extrabold transition-all hover:border-red-500/50 md:inline-flex"
          title="Seasons, Power Tools & Shortcuts (?)"
          @click="openPowerTools"
        >
          ?
        </button>

        <template v-if="loggedIn && user">
          <div v-if="anilistConnected" ref="notificationMenuRef" class="relative mr-1 flex items-center c-ow202j">
            <button
              @click="isNotificationOpen = !isNotificationOpen"
              class="group relative p-2 text-gray-400 transition-all duration-300 outline-none hover:text-primary c-ow202j"
              :aria-expanded="isNotificationOpen"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="lucide-icon lucide lucide-bell size-5 transition-transform duration-300 group-hover:scale-110"><path d="M10.268 21a2 2 0 0 0 3.464 0"></path><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"></path></svg>
            </button>

            <Transition
              enter-active-class="transition duration-200 ease-out"
              enter-from-class="opacity-0 scale-95 -translate-y-2"
              enter-to-class="opacity-100 scale-100 translate-y-0"
              leave-active-class="transition duration-150 ease-in"
              leave-from-class="opacity-100 scale-100 translate-y-0"
              leave-to-class="opacity-0 scale-95 -translate-y-2"
            >
              <div
                v-if="isNotificationOpen"
                class="kuroto-glass absolute top-[calc(100%+8px)] -right-2 z-50 flex w-64 origin-top-right flex-col overflow-hidden rounded-2xl outline-none c-ow202j"
              >
                <div class="h-1 w-full bg-gradient-to-r from-primary/60 via-primary to-primary/60 c-ow202j"></div>
                <div class="scrollbar-thin max-h-[350px] min-h-[150px] overflow-y-auto c-ow202j relative">
                  <div v-if="loadingNotifications" class="absolute inset-0 flex items-center justify-center bg-[#0a0a0a]/50 backdrop-blur-sm z-10">
                    <svg class="size-6 animate-spin text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  </div>
                  <div v-if="!loadingNotifications && notifications.length === 0" class="flex flex-col items-center justify-center p-8 text-center text-gray-500">
                    <p class="text-xs font-medium">No new notifications</p>
                  </div>
                  <NuxtLink
                    v-for="notif in notifications"
                    :key="notif.id"
                    :to="notif.url"
                    class="block w-full border-b border-white/5 text-left transition-colors hover:bg-white/[0.03] bg-primary/[0.02] c-ow202j"
                    @click="isNotificationOpen = false"
                  >
                    <div class="p-4 c-ow202j">
                      <div class="flex gap-3 c-ow202j">
                        <img v-if="notif.image" :alt="notif.title" :src="notif.image" class="h-14 w-10 rounded-md shrink-0 object-cover ring-1 ring-white/10 c-ow202j">
                        <div class="min-w-0 flex-1 c-ow202j">
                          <p class="line-clamp-2 text-[13px] leading-snug font-medium text-gray-200 c-ow202j">{{ notif.title }}</p>
                          <p class="mt-1.5 text-[11px] font-medium tracking-wide text-primary/70 c-ow202j">{{ timeAgo(notif.createdAt) }}</p>
                        </div>
                        <div class="mt-1.5 size-2 shrink-0 rounded-full bg-primary c-ow202j"></div>
                      </div>
                    </div>
                  </NuxtLink>
                </div>
              </div>
            </Transition>
          </div>

          <div ref="profileMenuRef" class="relative c-ow202j">
            <button
              @click="isProfileOpen = !isProfileOpen"
              class="kuroto-glass flex items-center gap-2.5 rounded-full px-2.5 py-1 transition-all duration-200 hover:border-primary/50 c-ow202j"
              aria-label="User Menu"
              :aria-expanded="isProfileOpen"
            >
              <AvatarWithDecoration
                :src="effectiveAvatar"
                :alt="effectiveName"
                :decoration="profile.avatarDecoration"
                :status="profile.status"
                size-class="size-7"
              />
              <span
                class="hidden max-w-[110px] truncate pr-1 text-xs font-bold sm:inline"
                :style="{ textShadow: profile.nameplateStyle === 'crimson-glow' ? `0 0 10px ${profile.themeColors?.primary || '#dc2626'}` : undefined }"
              >
                {{ effectiveName }}
              </span>
            </button>

            <Transition
              enter-active-class="transition duration-200 ease-out"
              enter-from-class="opacity-0 scale-95 -translate-y-2"
              enter-to-class="opacity-100 scale-100 translate-y-0"
              leave-active-class="transition duration-150 ease-in"
              leave-from-class="opacity-100 scale-100 translate-y-0"
              leave-to-class="opacity-0 scale-95 -translate-y-2"
            >
              <div
                v-if="isProfileOpen"
                class="kuroto-glass absolute top-[calc(100%+10px)] -right-2 z-50 w-72 origin-top-right overflow-hidden rounded-2xl p-2 outline-none c-ow202j"
              >
                <DiscordProfileCard compact :show-stats="false" />
                <div class="mt-2 flex flex-col gap-0.5 c-ow202j" @click="isProfileOpen = false">
                  <NuxtLink to="/chat" active-class="is-active" class="group flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-semibold text-white transition-all duration-200 hover:bg-white/10 c-ow202j">
                    <span>Friends &amp; Chat</span>
                    <span class="rounded bg-red-600/30 px-1.5 py-0.5 text-[10px] font-bold uppercase text-red-200">Discord</span>
                  </NuxtLink>
                  <NuxtLink to="/profile" active-class="is-active" class="group flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-semibold text-primary transition-all duration-200 hover:bg-primary/15 c-ow202j">
                    <span>Customize Profile</span>
                    <span class="rounded bg-primary/20 px-1.5 py-0.5 text-[10px] font-bold uppercase">Free</span>
                  </NuxtLink>
                  <button type="button" class="group flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-gray-300 transition-all duration-200 hover:bg-primary/10 hover:text-primary c-ow202j" @click="openPowerTools">
                    <span>Seasons, Shortcuts &amp; Backup</span>
                    <kbd class="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-mono">?</kbd>
                  </button>
                  <NuxtLink to="/settings" active-class="is-active" class="group flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-gray-300 transition-all duration-200 hover:bg-primary/10 hover:text-primary c-ow202j">
                    Settings
                  </NuxtLink>
                  <NuxtLink to="/watchlist" active-class="is-active" class="group flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-gray-300 transition-all duration-200 hover:bg-primary/10 hover:text-primary c-ow202j">
                    Watchlist
                  </NuxtLink>
                  <NuxtLink to="/continue-watching" active-class="is-active" class="group flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-gray-300 transition-all duration-200 hover:bg-primary/10 hover:text-primary c-ow202j">
                    Continue Watching
                  </NuxtLink>
                  <NuxtLink to="/continue-reading" active-class="is-active" class="group flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-gray-300 transition-all duration-200 hover:bg-primary/10 hover:text-primary c-ow202j">
                    Continue Reading
                  </NuxtLink>
                </div>
                <div class="mx-2 my-1.5 h-[1px] bg-white/[0.06] c-ow202j"></div>
                <button
                  @click="handleSignOut"
                  class="group flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-400/90 transition-all duration-200 hover:bg-red-500/10 hover:text-red-400 focus:outline-none c-ow202j"
                >
                  Sign Out
                </button>
              </div>
            </Transition>
          </div>
        </template>
        <template v-else>
          <NuxtLink to="/profile" class="kuroto-glass hidden items-center gap-2 rounded-full px-2.5 py-1 text-xs font-semibold transition-all hover:border-primary/40 sm:inline-flex" title="Customize Profile (Free)">
            <AvatarWithDecoration
              :src="effectiveAvatar"
              :decoration="profile.avatarDecoration"
              :status="profile.status"
              size-class="size-6"
            />
            <span>Profile</span>
          </NuxtLink>
          <button @click="openLoginModal()" class="header-cta c-ow202j ml-1 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-red-600/30 transition-all hover:brightness-110">Sign In</button>
        </template>
      </div>
    </div>
  </header>

  <Transition
    enter-active-class="transition duration-400 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
    enter-from-class="opacity-0 -translate-y-8 scale-95"
    enter-to-class="opacity-100 translate-y-0 scale-100"
    leave-active-class="duration-0 ease-linear"
    leave-from-class="opacity-100"
    leave-to-class="opacity-0"
  >
    <QuickSearchModal
      v-if="isSearchOpen"
      :is-open="isSearchOpen"
      @close="isSearchOpen = false"
      @open="isSearchOpen = true"
    />
  </Transition>
</template>
