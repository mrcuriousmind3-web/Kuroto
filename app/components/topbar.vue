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
  scrollRatio.value = Math.min(window.scrollY / 180, 1)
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
  window.addEventListener('scroll', handleScroll, { passive: true })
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
    class="fixed top-0 left-0 right-0 z-[9999] border-b transition-colors duration-200 c-ow202j"
    :style="{
      backgroundColor: themeMode === 'light'
        ? `rgba(255, 255, 255, ${0.72 + scrollRatio * 0.18})`
        : `rgba(14, 14, 18, ${0.64 + scrollRatio * 0.22})`,
      borderColor: themeMode === 'light'
        ? `rgba(60, 60, 67, ${0.1 + scrollRatio * 0.06})`
        : `rgba(255, 255, 255, ${0.09 + scrollRatio * 0.05})`,
      backdropFilter: `blur(${22 + scrollRatio * 12}px) saturate(190%)`,
      webkitBackdropFilter: `blur(${22 + scrollRatio * 12}px) saturate(190%)`
    }"
  >
    <div class="relative z-10 flex w-full items-center justify-between gap-2 px-3.5 py-2.5 sm:px-6 c-ow202j">
      <!-- Left: Menu Button, Dual-Mode Logo & Apple Spotlight Search Bar -->
      <div class="flex min-w-0 items-center gap-2 sm:gap-3 c-ow202j">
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
            <div class="hud-menu-head lg:hidden c-ow202j">
              <span class="hud-menu-head-text c-ow202j">Browse</span>
            </div>

            <nav class="hud-menu-group lg:hidden c-ow202j" @click="isMenuOpen = false">
              <NuxtLink to="/home" active-class="is-active" class="hud-menu-item c-ow202j">
                <span class="hud-menu-icon c-ow202j">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="size-4"><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"></path><path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path></svg>
                </span>
                <span class="hud-menu-label c-ow202j">Home</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="hud-menu-chev size-3.5"><path d="m9 18 6-6-6-6"></path></svg>
              </NuxtLink>
              <NuxtLink to="/search" active-class="is-active" class="hud-menu-item c-ow202j">
                <span class="hud-menu-icon c-ow202j">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="size-4"><path d="m21 21-4.34-4.34"></path><circle cx="11" cy="11" r="8"></circle></svg>
                </span>
                <span class="hud-menu-label c-ow202j">Search</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="hud-menu-chev size-3.5"><path d="m9 18 6-6-6-6"></path></svg>
              </NuxtLink>
              <NuxtLink to="/schedule" active-class="is-active" class="hud-menu-item c-ow202j">
                <span class="hud-menu-icon c-ow202j">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="size-4"><path d="M8 2v4"></path><path d="M16 2v4"></path><rect width="18" height="18" x="3" y="4" rx="2"></rect><path d="M3 10h18"></path></svg>
                </span>
                <span class="hud-menu-label c-ow202j">Schedule</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="hud-menu-chev size-3.5"><path d="m9 18 6-6-6-6"></path></svg>
              </NuxtLink>
              <NuxtLink to="/manga" active-class="is-active" class="hud-menu-item c-ow202j">
                <span class="hud-menu-icon c-ow202j">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="size-4"><rect width="8" height="18" x="3" y="3" rx="1"></rect><path d="M7 3v18"></path><path d="M20.4 18.9c.2.5-.1 1.1-.6 1.3l-1.9.7c-.5.2-1.1-.1-1.3-.6L11.1 5.1c-.2-.5.1-1.1.6-1.3l1.9-.7c.5-.2 1.1.1 1.3.6Z"></path></svg>
                </span>
                <span class="hud-menu-label c-ow202j">Manga</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="hud-menu-chev size-3.5"><path d="m9 18 6-6-6-6"></path></svg>
              </NuxtLink>
            </nav>

            <div class="hud-menu-head c-ow202j">
              <span class="hud-menu-head-text c-ow202j">Social, Appearance &amp; Library</span>
            </div>

            <nav class="hud-menu-group c-ow202j" @click="isMenuOpen = false">
              <NuxtLink to="/chat" active-class="is-active" class="hud-menu-item c-ow202j">
                <span class="hud-menu-icon c-ow202j">💬</span>
                <span class="hud-menu-label c-ow202j">Friends &amp; Chat</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="hud-menu-chev size-3.5"><path d="m9 18 6-6-6-6"></path></svg>
              </NuxtLink>
              <NuxtLink to="/profile" active-class="is-active" class="hud-menu-item c-ow202j">
                <span class="hud-menu-icon c-ow202j">✨</span>
                <span class="hud-menu-label c-ow202j">Profile Studio</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="hud-menu-chev size-3.5"><path d="m9 18 6-6-6-6"></path></svg>
              </NuxtLink>
              <button type="button" class="hud-menu-item c-ow202j w-full text-left" @click="toggleThemeMode">
                <span class="hud-menu-icon c-ow202j">{{ themeMode === 'light' ? '🌙' : '☀️' }}</span>
                <span class="hud-menu-label c-ow202j">{{ themeMode === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode' }}</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="hud-menu-chev size-3.5"><path d="m9 18 6-6-6-6"></path></svg>
              </button>
              <button type="button" class="hud-menu-item c-ow202j w-full text-left" @click="openPowerTools">
                <span class="hud-menu-icon c-ow202j">{{ activeMeta.icon }}</span>
                <span class="hud-menu-label c-ow202j">Seasons, Shortcuts &amp; Backup</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="hud-menu-chev size-3.5"><path d="m9 18 6-6-6-6"></path></svg>
              </button>
              <NuxtLink to="/watchlist" active-class="is-active" class="hud-menu-item c-ow202j">
                <span class="hud-menu-icon c-ow202j">🔖</span>
                <span class="hud-menu-label c-ow202j">Watchlist</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="hud-menu-chev size-3.5"><path d="m9 18 6-6-6-6"></path></svg>
              </NuxtLink>
              <NuxtLink to="/continue-watching" active-class="is-active" class="hud-menu-item c-ow202j">
                <span class="hud-menu-icon c-ow202j">⏱️</span>
                <span class="hud-menu-label c-ow202j">Continue Watching</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="hud-menu-chev size-3.5"><path d="m9 18 6-6-6-6"></path></svg>
              </NuxtLink>
              <NuxtLink to="/continue-reading" active-class="is-active" class="hud-menu-item c-ow202j">
                <span class="hud-menu-icon c-ow202j">📖</span>
                <span class="hud-menu-label c-ow202j">Continue Reading</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="hud-menu-chev size-3.5"><path d="m9 18 6-6-6-6"></path></svg>
              </NuxtLink>
              <NuxtLink to="/settings" active-class="is-active" class="hud-menu-item c-ow202j">
                <span class="hud-menu-icon c-ow202j">⚙️</span>
                <span class="hud-menu-label c-ow202j">Settings</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="hud-menu-chev size-3.5"><path d="m9 18 6-6-6-6"></path></svg>
              </NuxtLink>
              <a target="_blank" rel="noopener noreferrer" class="hud-menu-item c-ow202j" :href="restatusUrl">
                <span class="hud-menu-icon c-ow202j">💻</span>
                <span class="hud-menu-label c-ow202j">Source Code</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="hud-menu-chev size-3.5"><path d="m9 18 6-6-6-6"></path></svg>
              </a>
              <NuxtLink to="/" active-class="is-active" class="hud-menu-item c-ow202j">
                <span class="hud-menu-icon c-ow202j">🧭</span>
                <span class="hud-menu-label c-ow202j">Start Page</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="hud-menu-chev size-3.5"><path d="m9 18 6-6-6-6"></path></svg>
              </NuxtLink>
              <a target="_blank" rel="noopener noreferrer" class="hud-menu-item c-ow202j" href="/api/health">
                <span class="hud-menu-icon c-ow202j">🩺</span>
                <span class="hud-menu-label c-ow202j">API Status</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="hud-menu-chev size-3.5"><path d="m9 18 6-6-6-6"></path></svg>
              </a>
            </nav>
          </div>
        </div>

        <NuxtLink to="/home" class="group relative flex shrink-0 items-center c-ow202j">
          <img
            src="/logo.svg"
            alt="Kuroto"
            class="kuroto-logo-dark h-9 w-auto rounded-lg transition-transform duration-300 group-hover:scale-105 sm:h-10 c-ow202j"
          >
          <img
            src="/logo-light.svg"
            alt="Kuroto"
            class="kuroto-logo-light h-9 w-auto rounded-lg transition-transform duration-300 group-hover:scale-105 sm:h-10 c-ow202j"
          >
          <svg
            v-if="activeSeason === 'christmas'"
            viewBox="0 0 64 48"
            class="pointer-events-none absolute -top-2 -left-1 z-20 size-7 -rotate-12 drop-shadow-[0_2px_6px_rgba(220,38,38,0.65)] sm:size-8"
            aria-hidden="true"
          >
            <path d="M10 34 C14 14 34 6 50 16 C42 20 38 28 38 34 Z" fill="#dc2626" stroke="#991b1b" stroke-width="2"/>
            <rect x="6" y="31" width="36" height="8" rx="4" fill="#ffffff" stroke="#fecaca" stroke-width="1"/>
            <circle cx="52" cy="17" r="5.5" fill="#ffffff" stroke="#fecaca" stroke-width="1"/>
          </svg>
        </NuxtLink>

        <!-- Apple Maps Spotlight Search Trigger Pill (responsive width to avoid overlap at ~860px) -->
        <button
          @click="isSearchOpen = true"
          class="apple-pill hidden w-40 items-center gap-2 px-3 py-1.5 text-left transition-all md:flex lg:w-56 xl:w-72 c-ow202j"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="size-4 shrink-0 text-[var(--muted-foreground)]"><path d="m21 21-4.34-4.34"></path><circle cx="11" cy="11" r="8"></circle></svg>
          <span class="truncate text-sm font-medium text-[var(--muted-foreground)] c-ow202j">Search Kuroto...</span>
          <div class="ml-auto hidden items-center gap-1 text-[11px] font-semibold text-[var(--muted-foreground)] lg:flex c-ow202j">
            <kbd class="rounded-md border border-[var(--border)] bg-[var(--apple-fill)] px-1.5 py-0.5 text-[11px] text-[var(--foreground)]">⌘</kbd>
            <kbd class="rounded-md border border-[var(--border)] bg-[var(--apple-fill)] px-1.5 py-0.5 text-[11px] text-[var(--foreground)]">S</kbd>
          </div>
        </button>
      </div>

      <!-- Right: Apple Maps Utility Capsules & Account -->
      <div class="flex shrink-0 items-center gap-1.5 sm:gap-2 c-ow202j">
        <button
          @click="isSearchOpen = true"
          class="apple-pill flex size-9 items-center justify-center md:hidden c-ow202j"
          aria-label="Search"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21 21-4.34-4.34"></path><circle cx="11" cy="11" r="8"></circle></svg>
        </button>

        <button
          type="button"
          class="apple-pill flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold sm:px-3"
          :title="`Season Effect: ${activeMeta.label} (Click to switch)`"
          @click="cycleSeasonMode"
        >
          <span>{{ activeMeta.icon }}</span>
          <span class="hidden xl:inline">{{ activeMeta.label }}</span>
        </button>

        <button
          type="button"
          class="apple-pill flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold sm:px-3"
          :title="themeMode === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'"
          @click="toggleThemeMode"
        >
          <span>{{ themeMode === 'light' ? '🌙' : '☀️' }}</span>
          <span class="hidden lg:inline">{{ themeMode === 'light' ? 'Dark' : 'Light' }}</span>
        </button>

        <button
          type="button"
          :disabled="rollingRandom"
          class="apple-pill flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold disabled:opacity-60 sm:px-3"
          title="Random Anime"
          @click="goToRandomAnime"
        >
          <span>🎲</span>
          <span class="hidden xl:inline">{{ rollingRandom ? 'Rolling...' : 'Random' }}</span>
        </button>

        <NuxtLink
          to="/chat"
          class="apple-pill flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold sm:px-3"
          title="Friends & Chat"
        >
          <span>💬</span>
          <span class="hidden lg:inline">Chat</span>
        </NuxtLink>

        <button
          type="button"
          class="apple-pill hidden size-8 items-center justify-center text-xs font-bold md:inline-flex"
          title="Control Center, Seasons & Shortcuts (?)"
          @click="openPowerTools"
        >
          ?
        </button>

        <template v-if="loggedIn && user">
          <div v-if="anilistConnected" ref="notificationMenuRef" class="relative flex items-center c-ow202j">
            <button
              @click="isNotificationOpen = !isNotificationOpen"
              class="apple-pill flex size-9 items-center justify-center text-[var(--foreground)] c-ow202j"
              :aria-expanded="isNotificationOpen"
              aria-label="Notifications"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.268 21a2 2 0 0 0 3.464 0"></path><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"></path></svg>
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
                class="apple-popover absolute top-[calc(100%+10px)] -right-2 z-50 flex w-72 origin-top-right flex-col overflow-hidden rounded-[22px] outline-none c-ow202j"
              >
                <div class="scrollbar-thin max-h-[350px] min-h-[150px] overflow-y-auto relative">
                  <div v-if="loadingNotifications" class="absolute inset-0 flex items-center justify-center bg-[var(--popover)] backdrop-blur-sm z-10">
                    <svg class="size-6 animate-spin text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  </div>
                  <div v-if="!loadingNotifications && notifications.length === 0" class="flex flex-col items-center justify-center p-8 text-center text-[var(--muted-foreground)]">
                    <p class="text-xs font-medium">No new notifications</p>
                  </div>
                  <NuxtLink
                    v-for="notif in notifications"
                    :key="notif.id"
                    :to="notif.url"
                    class="block w-full border-b border-[var(--border)] text-left transition-colors hover:bg-[var(--apple-fill)] last:border-b-0"
                    @click="isNotificationOpen = false"
                  >
                    <div class="p-3.5">
                      <div class="flex gap-3">
                        <img v-if="notif.image" :alt="notif.title" :src="notif.image" class="h-14 w-10 rounded-lg shrink-0 object-cover border border-[var(--border)]">
                        <div class="min-w-0 flex-1">
                          <p class="line-clamp-2 text-[13px] leading-snug font-medium text-[var(--foreground)]">{{ notif.title }}</p>
                          <p class="mt-1 text-[11px] font-medium text-primary">{{ timeAgo(notif.createdAt) }}</p>
                        </div>
                        <div class="mt-1.5 size-2 shrink-0 rounded-full bg-primary"></div>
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
              class="apple-pill flex items-center gap-2 px-2 py-1 c-ow202j"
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
              <span class="hidden max-w-[110px] truncate pr-1.5 text-xs font-semibold text-[var(--foreground)] sm:inline">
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
                class="apple-popover absolute top-[calc(100%+10px)] -right-2 z-50 w-76 origin-top-right overflow-hidden rounded-[22px] p-2.5 outline-none c-ow202j"
              >
                <DiscordProfileCard compact :show-stats="false" />
                <div class="mt-2 flex flex-col gap-0.5 c-ow202j" @click="isProfileOpen = false">
                  <NuxtLink to="/chat" active-class="is-active" class="flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--apple-fill)]">
                    <span>Friends &amp; Chat</span>
                    <span class="rounded-full bg-[var(--accent)] px-2 py-0.5 text-[10px] font-bold text-primary">Messages</span>
                  </NuxtLink>
                  <NuxtLink to="/profile" active-class="is-active" class="flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-semibold text-primary transition-colors hover:bg-[var(--accent)]">
                    <span>Profile Studio</span>
                    <span class="rounded-full bg-[var(--accent)] px-2 py-0.5 text-[10px] font-bold">Free</span>
                  </NuxtLink>
                  <button type="button" class="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--apple-fill)]" @click="openPowerTools">
                    <span>Control Center &amp; Seasons</span>
                    <kbd class="rounded-md border border-[var(--border)] bg-[var(--apple-fill)] px-1.5 py-0.5 text-[10px] font-mono text-[var(--muted-foreground)]">?</kbd>
                  </button>
                  <NuxtLink to="/settings" active-class="is-active" class="flex w-full items-center rounded-xl px-3 py-2 text-sm font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--apple-fill)]">
                    Settings
                  </NuxtLink>
                  <NuxtLink to="/watchlist" active-class="is-active" class="flex w-full items-center rounded-xl px-3 py-2 text-sm font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--apple-fill)]">
                    Watchlist
                  </NuxtLink>
                  <NuxtLink to="/continue-watching" active-class="is-active" class="flex w-full items-center rounded-xl px-3 py-2 text-sm font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--apple-fill)]">
                    Continue Watching
                  </NuxtLink>
                  <NuxtLink to="/continue-reading" active-class="is-active" class="flex w-full items-center rounded-xl px-3 py-2 text-sm font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--apple-fill)]">
                    Continue Reading
                  </NuxtLink>
                </div>
                <div class="mx-2 my-1.5 h-px bg-[var(--border)]"></div>
                <button
                  @click="handleSignOut"
                  class="flex w-full items-center rounded-xl px-3 py-2 text-sm font-semibold text-red-500 transition-colors hover:bg-red-500/10"
                >
                  Sign Out
                </button>
              </div>
            </Transition>
          </div>
        </template>
        <template v-else>
          <NuxtLink to="/profile" class="apple-pill hidden items-center gap-2 px-2.5 py-1 text-xs font-semibold sm:inline-flex" title="Profile Studio (Free)">
            <AvatarWithDecoration
              :src="effectiveAvatar"
              :decoration="profile.avatarDecoration"
              :status="profile.status"
              size-class="size-6"
            />
            <span>Profile</span>
          </NuxtLink>
          <button @click="openLoginModal()" class="apple-btn-primary px-3.5 py-1.5 text-xs sm:px-4 sm:text-sm">Sign In</button>
        </template>
      </div>
    </div>
  </header>

  <Transition
    enter-active-class="transition duration-300 ease-out"
    enter-from-class="opacity-0 -translate-y-4 scale-95"
    enter-to-class="opacity-100 translate-y-0 scale-100"
    leave-active-class="transition duration-150 ease-in"
    leave-from-class="opacity-100 scale-100"
    leave-to-class="opacity-0 scale-95"
  >
    <QuickSearchModal
      v-if="isSearchOpen"
      :is-open="isSearchOpen"
      @close="isSearchOpen = false"
      @open="isSearchOpen = true"
    />
  </Transition>
</template>
