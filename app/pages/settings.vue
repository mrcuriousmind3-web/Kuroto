<script setup>
definePageMeta({
  layout: 'error'
})
useHead({ title: 'Settings — Kuroto' })
import { ref, reactive, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'
import AvatarWithDecoration from '~/components/AvatarWithDecoration.vue'
import { useAuth } from '~/composables/useAuth'
import { useProfile } from '~/composables/useProfile'
import { useThemeMode } from '~/composables/useThemeMode'
import { useSeasonEffects } from '~/composables/useSeasonEffects'

const { themeMode, setThemeMode } = useThemeMode()
const { seasonSetting, activeMeta: activeSeasonMeta, SEASON_OPTIONS, setSeasonMode } = useSeasonEffects()

const config = useRuntimeConfig()
const primarySiteUrl = 'https://kuroto.vercel.app'
const cloudflareMirrorUrl = config.public.cloudflareUrl || 'https://kuroto.mrcuriousmind3.workers.dev'
const copiedTarget = ref('')
let copyResetTimer = null

async function copyMirrorUrl(url, key) {
  if (typeof navigator === 'undefined' || !navigator.clipboard) return
  try {
    await navigator.clipboard.writeText(url)
    copiedTarget.value = key
    if (copyResetTimer) clearTimeout(copyResetTimer)
    copyResetTimer = setTimeout(() => { copiedTarget.value = '' }, 2200)
  } catch {}
}

const activeTab = ref('preferences')

const tabs = [
  { id: 'preferences', label: 'Preferences', icon: 'settings' },
  { id: 'sync', label: 'Sync', icon: 'sync' },
]

const activeIndex = computed(() => tabs.findIndex(tab => tab.id === activeTab.value))
const sectionOffset = (tabId) => tabs.findIndex(tab => tab.id === tabId) - activeIndex.value

const setActiveTab = (tabId) => {
  activeTab.value = tabId
}

let wheelLock = false
let wheelAccum = 0
let wheelResetTimer = null
const WHEEL_TRIGGER_DISTANCE = 420
const WHEEL_IDLE_RESET_MS = 300

const moveSettingsSection = (delta) => {
  if (wheelLock) return
  wheelAccum += delta
  clearTimeout(wheelResetTimer)
  wheelResetTimer = window.setTimeout(() => { wheelAccum = 0 }, WHEEL_IDLE_RESET_MS)
  if (Math.abs(wheelAccum) < WHEEL_TRIGGER_DISTANCE) return

  const direction = wheelAccum > 0 ? 1 : -1
  wheelAccum = 0
  const index = tabs.findIndex(tab => tab.id === activeTab.value)
  const next = tabs[index + direction]
  if (!next) return
  wheelLock = true
  setActiveTab(next.id)
  window.setTimeout(() => { wheelLock = false }, 620)
}

const {
  user,
  localUser,
  anilistUser: authAniListUser,
  loggedIn,
  localLoggedIn,
  anilistConnected,
  openLoginModal,
  syncAccountSnapshot,
  login,
  logout,
  init
} = useAuth()
const { profile, effectiveName, effectiveAvatar } = useProfile()

const aniListConnected = anilistConnected
const aniListUser = computed(() => authAniListUser.value || {
  id: null,
  name: '',
  avatar: '/avatar-fallback.svg',
  animeCount: '?',
  episodeCount: '?'
})

const preferences = reactive({
  preferDub: false,
  skipIntro: false,
  skipOutro: false,
  autoNext: true,
  autoPlay: false,
  showComments: false,
  notifLang: 'eng',
  watchlistFolders: {
    watching: true,
    planning: true,
    paused: false,
    completed: true,
    dropped: false
  },
  syncThreshold: 80
})

const syncFormats = reactive({
  json: { mode: 'export' },
  xml: { mode: 'export' },
  txt: { mode: 'export' }
})

const PREFS_KEY = 'kuroto:player-prefs'
const LEGACY_PREFS_KEY = 'anikage:player-prefs'
const WATCHLIST_KEY = 'kuroto:watchlist'
const LEGACY_WATCHLIST_KEY = 'reanime:watchlist'
const PROGRESS_KEY = 'kuroto:local-progress'

const connectAniList = () => login('/settings')
const disconnectAniList = () => logout()

let hydratingPrefs = true

function readSavedPrefs() {
  try {
    const raw = window.localStorage.getItem(PREFS_KEY) || window.localStorage.getItem(LEGACY_PREFS_KEY) || '{}'
    const saved = JSON.parse(raw)
    hydratingPrefs = true
    if (typeof saved.preferDub === 'boolean') preferences.preferDub = saved.preferDub
    const skipIntroVal = saved.skipIntro ?? saved.autoSkipIntro
    if (typeof skipIntroVal === 'boolean') preferences.skipIntro = skipIntroVal
    const skipOutroVal = saved.skipOutro ?? saved.autoSkip
    if (typeof skipOutroVal === 'boolean') preferences.skipOutro = skipOutroVal
    if (typeof saved.autoNext === 'boolean') preferences.autoNext = saved.autoNext
    if (typeof saved.autoPlay === 'boolean') preferences.autoPlay = saved.autoPlay
    if (typeof saved.showComments === 'boolean') preferences.showComments = saved.showComments
    if (typeof saved.syncThreshold === 'number') preferences.syncThreshold = saved.syncThreshold
  } catch {}
  nextTick(() => { hydratingPrefs = false })
}

onMounted(async () => {
  readSavedPrefs()
  await init()
  readSavedPrefs()
  window.addEventListener('kuroto:account-hydrated', readSavedPrefs)
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('kuroto:account-hydrated', readSavedPrefs)
  }
})

watch(() => preferences.preferDub, (val) => {
  if (hydratingPrefs) return
  try {
    const saved = JSON.parse(window.localStorage.getItem(PREFS_KEY) || '{}')
    saved.preferredCategory = val ? 'dub' : 'h-sub'
    saved.preferDub = val
    saved.updatedAt = Date.now()
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(saved))
  } catch {}
})

watch(preferences, (val) => {
  if (hydratingPrefs) return
  try {
    const saved = JSON.parse(window.localStorage.getItem(PREFS_KEY) || '{}')
    const merged = {
      ...saved,
      preferDub: val.preferDub,
      skipIntro: val.skipIntro,
      autoSkipIntro: val.skipIntro,
      skipOutro: val.skipOutro,
      autoSkip: val.skipOutro,
      autoNext: val.autoNext,
      autoPlay: val.autoPlay,
      showComments: val.showComments,
      syncThreshold: val.syncThreshold,
      updatedAt: Date.now()
    }
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(merged))
    if (localLoggedIn.value) {
      syncAccountSnapshot({ preferences: merged })
    }
  } catch {}
}, { deep: true })

const toggleFormatMode = (format, mode) => {
  syncFormats[format].mode = mode
}

const WATCHLIST_STATUSES = ['Completed', 'Watching', 'Plan To Watch', 'On Hold', 'Dropped']
const MAL_STATUS_LABEL = {
  'Completed': 'Completed',
  'Watching': 'Watching',
  'Plan To Watch': 'Plan to Watch',
  'On Hold': 'On-Hold',
  'Dropped': 'Dropped'
}

const pad2 = n => String(n).padStart(2, '0')
const formatMalDate = date => (date && date.year) ? `${date.year}-${pad2(date.month)}-${pad2(date.day)}` : '0000-00-00'
const escapeCdata = str => String(str ?? '').replace(/]]>/g, ']]]]><![CDATA[>')

const buildExportContent = (format, watchlist) => {
  if (format === 'json') {
    return JSON.stringify(watchlist, null, 4)
  }

  if (format === 'txt') {
    return WATCHLIST_STATUSES.map(status => {
      const entries = (watchlist[status] || []).map(item => `${item.name} | ${item.link}`)
      return entries.length ? `# ${status}\n${entries.join('\n')}` : `# ${status}`
    }).join('\n\n') + '\n'
  }

  const animeBlocks = WATCHLIST_STATUSES.flatMap(status =>
    (watchlist[status] || []).map(item => `  <anime>
    <series_animedb_id>${item.mal_id ?? 0}</series_animedb_id>
    <series_title><![CDATA[${escapeCdata(item.name)}]]></series_title>
    <my_watched_episodes>0</my_watched_episodes>
    <my_start_date>${formatMalDate(item.started_at)}</my_start_date>
    <my_finish_date>${formatMalDate(item.completed_at)}</my_finish_date>
    <my_score>0</my_score>
    <my_status>${MAL_STATUS_LABEL[status] || status}</my_status>
    <update_on_import>1</update_on_import>
  </anime>`)
  )

  return `<?xml version="1.0" encoding="UTF-8"?>\n<myanimelist>\n  <myinfo>\n    <user_export_type>1</user_export_type>\n  </myinfo>\n\n${animeBlocks.join('\n\n')}\n</myanimelist>\n`
}

const MIME_TYPES = { json: 'application/json', xml: 'application/xml', txt: 'text/plain' }

const handleSyncAction = (format) => {
  const mode = syncFormats[format].mode
  if (mode === 'import') {
    document.getElementById('settings-import-file')?.click()
    return
  }
  const rawList = window.localStorage.getItem(WATCHLIST_KEY) || window.localStorage.getItem(LEGACY_WATCHLIST_KEY) || '{}'
  const watchlist = JSON.parse(rawList)
  const content = buildExportContent(format, watchlist)
  const blob = new Blob([content], { type: MIME_TYPES[format] })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `kuroto-backup.${format}`
  link.click()
  URL.revokeObjectURL(link.href)
}

const importBackup = async event => {
  const file = event.target.files?.[0]
  if (!file) return
  try {
    const data = JSON.parse(await file.text())
    const isWatchlistShape = WATCHLIST_STATUSES.some(status => Array.isArray(data[status]))

    if (isWatchlistShape) {
      window.localStorage.setItem(WATCHLIST_KEY, JSON.stringify(data))
    } else {
      if (data.preferences) window.localStorage.setItem(PREFS_KEY, JSON.stringify(data.preferences))
      if (data.progress) window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(data.progress))
      if (data.watchlist) window.localStorage.setItem(WATCHLIST_KEY, JSON.stringify(data.watchlist))
    }
    if (localLoggedIn.value) await syncAccountSnapshot(null, true)
    window.location.reload()
  } catch { alert('Choose a valid Kuroto JSON backup.') }
  event.target.value = ''
}

const onSettingsWheel = event => {
  if (event.target instanceof Element && event.target.closest('.settings-sidebar')) return
  moveSettingsSection(event.deltaY)
}
onMounted(() => window.addEventListener('wheel', onSettingsWheel, { passive: true }))
onUnmounted(() => window.removeEventListener('wheel', onSettingsWheel))

const sidebarEl = ref(null)
const sidebarHidden = ref(false)

const checkSidebarVisibility = () => {
  const el = sidebarEl.value
  if (!el) return
  const style = window.getComputedStyle(el)
  sidebarHidden.value = style.display === 'none' || el.offsetParent === null
}

onMounted(() => {
  checkSidebarVisibility()
  window.addEventListener('resize', checkSidebarVisibility)
})
onUnmounted(() => window.removeEventListener('resize', checkSidebarVisibility))

const pagesHeight = ref('auto')
let sectionResizeObservers = []

const syncPagesHeight = () => {
  const el = document.getElementById(`section-${activeTab.value}`)
  if (el) pagesHeight.value = `${el.scrollHeight}px`
}

onMounted(async () => {
  await nextTick()
  syncPagesHeight()
  ;['section-preferences', 'section-sync'].forEach(id => {
    const el = document.getElementById(id)
    if (!el) return
    const ro = new ResizeObserver(() => {
      if (id === `section-${activeTab.value}`) syncPagesHeight()
    })
    ro.observe(el)
    sectionResizeObservers.push(ro)
  })
})
onUnmounted(() => sectionResizeObservers.forEach(ro => ro.disconnect()))

watch(activeTab, async () => {
  await nextTick()
  syncPagesHeight()
})
</script>

<template>
  <main class="flex-1 pt-16 pb-20 lg:pb-0 text-[var(--foreground)]">
    <div class="settings-shell is-ready">
      <input id="settings-import-file" class="hidden" type="file" accept="application/json" @change="importBackup">
      <div v-show="sidebarHidden" class="scroll-indicators" aria-label="Settings sections">
        <button class="scroll-dot" :class="{ active: activeTab === 'preferences' }" aria-label="Go to Preferences section" @click="setActiveTab('preferences')"></button>
        <button class="scroll-dot" :class="{ active: activeTab === 'sync' }" aria-label="Go to Sync section" @click="setActiveTab('sync')"></button>
      </div>

      <!-- SIDEBAR -->
      <aside ref="sidebarEl" class="settings-sidebar animate-fade-in" style="animation-delay: 50ms;">
        <div>
          <h2 class="sidebar-label">Settings</h2>
          <nav class="sidebar-nav">
            <button
              @click="setActiveTab('preferences')"
              :class="['sidebar-nav-item', { active: activeTab === 'preferences' }]"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink: 0;"><path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"></path><circle cx="12" cy="12" r="3"></circle></svg>
              Preferences
            </button>

            <button
              @click="setActiveTab('sync')"
              :class="['sidebar-nav-item', { active: activeTab === 'sync' }]"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink: 0;"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"></path><path d="M21 3v5h-5"></path><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"></path><path d="M8 16H3v5"></path></svg>
              Sync &amp; Account
            </button>
          </nav>
        </div>

        <div class="sidebar-stats">
          <h3 class="sidebar-label">Account Info</h3>
          <div class="stat-item">
            <span class="stat-label">User ID</span>
            <span class="stat-value stat-value-small">
              {{ aniListConnected ? aniListUser.id : (localLoggedIn ? localUser.username : 'Not signed in') }}
            </span>
          </div>
          <div class="stat-item">
            <span class="stat-label">Account Name</span>
            <span class="stat-value">
              {{ effectiveName }}
            </span>
          </div>
          <div class="stat-item">
            <span class="stat-label">Status <span :style="{ backgroundColor: loggedIn ? 'var(--primary)' : 'var(--muted-foreground)' }" class="status-dot"></span></span>
            <span class="stat-value">
              {{ aniListConnected ? 'AniList Synced' : (localLoggedIn ? 'Cloud Saved' : 'Browser Only') }}
            </span>
          </div>
        </div>
      </aside>

      <!-- MAIN CONFIGURATION CONTENT -->
      <div class="settings-main">
        <div class="settings-pages" :style="{ height: pagesHeight }">

        <!-- SECTION: PREFERENCES -->
        <section
          id="section-preferences"
          class="settings-section"
          :style="{ transform: `translateY(${sectionOffset('preferences') * 100}%)` }"
          :class="{ 'is-active': activeTab === 'preferences' }"
          :aria-hidden="activeTab !== 'preferences'"
          :inert="activeTab !== 'preferences'"
        >
          <div class="section-inner">
            <div class="mb-5 flex items-center justify-between gap-3">
              <h2 class="section-heading !mb-0">Preferences</h2>
              <div class="apple-segmented lg:hidden">
                <button type="button" class="apple-segment" :class="{ 'is-active': activeTab === 'preferences' }" @click="setActiveTab('preferences')">Prefs</button>
                <button type="button" class="apple-segment" :class="{ 'is-active': activeTab === 'sync' }" @click="setActiveTab('sync')">Sync</button>
              </div>
            </div>

            <!-- macOS Appearance & Seasonal Effects Banner -->
            <div class="apple-sheet mb-5 rounded-[22px] p-5">
              <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 class="text-sm font-bold text-[var(--foreground)]">Appearance</h3>
                  <p class="mt-0.5 text-xs text-[var(--muted-foreground)]">Switch smoothly between bright Apple Maps daylight and obsidian Dark Mode.</p>
                </div>
                <div class="apple-segmented self-start sm:self-auto">
                  <button
                    type="button"
                    class="apple-segment"
                    :class="{ 'is-active': themeMode === 'light' }"
                    @click="setThemeMode('light')"
                  >
                    ☀️ Light
                  </button>
                  <button
                    type="button"
                    class="apple-segment"
                    :class="{ 'is-active': themeMode !== 'light' }"
                    @click="setThemeMode('dark')"
                  >
                    🌙 Dark
                  </button>
                </div>
              </div>

              <div class="mt-4 border-t border-[var(--border)] pt-4">
                <div class="mb-2.5 flex items-center justify-between">
                  <span class="text-xs font-bold text-[var(--foreground)]">Seasonal Effects</span>
                  <span class="text-xs font-semibold text-primary">{{ activeSeasonMeta.icon }} {{ activeSeasonMeta.label }}</span>
                </div>
                <div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <button
                    v-for="opt in SEASON_OPTIONS"
                    :key="opt.id"
                    type="button"
                    class="flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-all"
                    :class="seasonSetting === opt.id
                      ? 'border-primary/40 bg-primary/12 text-primary'
                      : 'border-[var(--border)] bg-[var(--apple-fill)] text-[var(--foreground)] hover:bg-[var(--apple-fill-hover)]'"
                    @click="setSeasonMode(opt.id)"
                  >
                    <span>{{ opt.icon }}</span>
                    <span class="truncate">{{ opt.label }}</span>
                  </button>
                </div>
              </div>
            </div>

            <div class="pref-grid">
              <!-- Show Comments -->
              <div class="pref-item">
                <div class="pref-desc">
                  <h3>Show comments</h3>
                  <p>Display the comments section on the watch page.</p>
                </div>
                <div class="pref-control">
                  <button type="button" @click="preferences.showComments = !preferences.showComments" :class="['toggle-switch', { active: preferences.showComments }]" aria-label="Toggle Show comments">
                    <span :class="['toggle-thumb', { active: preferences.showComments }]"></span>
                  </button>
                  <span class="toggle-label">Show comments</span>
                </div>
              </div>

              <!-- Default to Dubbed -->
              <div class="pref-item">
                <div class="pref-desc">
                  <h3>Default to Dubbed</h3>
                  <p>When available, prefer dubbed audio over subbed across all anime.</p>
                </div>
                <div class="pref-control">
                  <button type="button" @click="preferences.preferDub = !preferences.preferDub" :class="['toggle-switch', { active: preferences.preferDub }]" aria-label="Toggle Default to Dub">
                    <span :class="['toggle-thumb', { active: preferences.preferDub }]"></span>
                  </button>
                  <span class="toggle-label">Default to Dubbed</span>
                </div>
              </div>

              <!-- Skip Intro Automatically -->
              <div class="pref-item">
                <div class="pref-desc">
                  <h3>Skip intro automatically</h3>
                  <p>Automatically skip intro sequences when detected.</p>
                </div>
                <div class="pref-control">
                  <button type="button" @click="preferences.skipIntro = !preferences.skipIntro" :class="['toggle-switch', { active: preferences.skipIntro }]" aria-label="Toggle Skip intro automatically">
                    <span :class="['toggle-thumb', { active: preferences.skipIntro }]"></span>
                  </button>
                  <span class="toggle-label">Skip intro automatically</span>
                </div>
              </div>

              <!-- Skip Outro Automatically -->
              <div class="pref-item">
                <div class="pref-desc">
                  <h3>Skip outro automatically</h3>
                  <p>Automatically skip outro/ending sequences when detected.</p>
                </div>
                <div class="pref-control">
                  <button type="button" @click="preferences.skipOutro = !preferences.skipOutro" :class="['toggle-switch', { active: preferences.skipOutro }]" aria-label="Toggle Skip outro automatically">
                    <span :class="['toggle-thumb', { active: preferences.skipOutro }]"></span>
                  </button>
                  <span class="toggle-label">Skip outro automatically</span>
                </div>
              </div>

              <!-- Auto Next Episode -->
              <div class="pref-item">
                <div class="pref-desc">
                  <h3>Auto next episode</h3>
                  <p>Automatically play the next episode when current one finishes.</p>
                </div>
                <div class="pref-control">
                  <button type="button" @click="preferences.autoNext = !preferences.autoNext" :class="['toggle-switch', { active: preferences.autoNext }]" aria-label="Toggle Auto next episode">
                    <span :class="['toggle-thumb', { active: preferences.autoNext }]"></span>
                  </button>
                  <span class="toggle-label">Auto next episode</span>
                </div>
              </div>

              <!-- Auto Play -->
              <div class="pref-item">
                <div class="pref-desc">
                  <h3>Auto play</h3>
                  <p>Automatically start playing when you navigate to any episode or anime.</p>
                </div>
                <div class="pref-control">
                  <button type="button" @click="preferences.autoPlay = !preferences.autoPlay" :class="['toggle-switch', { active: preferences.autoPlay }]" aria-label="Toggle Auto play">
                    <span :class="['toggle-thumb', { active: preferences.autoPlay }]"></span>
                  </button>
                  <span class="toggle-label">Auto play</span>
                </div>
              </div>

              <!-- Sync Threshold -->
              <div class="pref-item pref-full" style="position: relative;">
                <div class="pref-desc">
                  <h3>Sync threshold</h3>
                  <p>The watch percentage required to mark progress as watched in AniList.</p>
                </div>
                <div class="sync-control">
                  <input
                    type="range" min="50" max="100" step="5"
                    v-model.number="preferences.syncThreshold"
                    class="sync-slider"
                    :style="{ background: `linear-gradient(to right, var(--primary) ${(preferences.syncThreshold - 50) * 2}%, var(--border) ${(preferences.syncThreshold - 50) * 2}%)` }"
                  >
                  <span class="sync-value">{{ preferences.syncThreshold }}%</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- SECTION: SYNC -->
        <section
          id="section-sync"
          class="settings-section"
          :style="{ transform: `translateY(${sectionOffset('sync') * 100}%)` }"
          :class="{ 'is-active': activeTab === 'sync' }"
          :aria-hidden="activeTab !== 'sync'"
          :inert="activeTab !== 'sync'"
        >
          <div class="section-inner">
            <div class="mb-5 flex items-center justify-between gap-3">
              <h2 class="section-heading !mb-0">Sync &amp; Account</h2>
              <div class="apple-segmented lg:hidden">
                <button type="button" class="apple-segment" :class="{ 'is-active': activeTab === 'preferences' }" @click="setActiveTab('preferences')">Prefs</button>
                <button type="button" class="apple-segment" :class="{ 'is-active': activeTab === 'sync' }" @click="setActiveTab('sync')">Sync</button>
              </div>
            </div>

            <div class="sync-grid animate-fade-in-up" style="animation-delay: 150ms;">
              <!-- Kuroto Account + Free Profile Studio -->
              <div :class="['anilist-integrator', { 'is-connected': localLoggedIn }]">
                <div class="integrator-header">
                  <div class="integrator-hero">
                    <AvatarWithDecoration
                      :src="effectiveAvatar"
                      :alt="effectiveName"
                      :decoration="profile.avatarDecoration"
                      :status="profile.status"
                      size-class="size-14"
                    />
                    <div class="integrator-title">
                      <h3>{{ localLoggedIn ? effectiveName : 'Kuroto Account & Profile' }}</h3>
                      <p class="anilist-stats-text">
                        {{ localLoggedIn ? 'Signed in · Saved in Vercel cloud storage & cache' : 'Customize Discord-style profile free or sign in to sync' }}
                      </p>
                    </div>
                  </div>
                  <div class="integrator-actions" style="display: flex; gap: 8px; flex-wrap: wrap;">
                    <NuxtLink to="/profile" class="btn-primary">Customize Profile</NuxtLink>
                    <button v-if="localLoggedIn" @click="logout" class="btn-ghost-danger">Sign Out</button>
                    <button v-else @click="openLoginModal()" class="btn-primary">Sign In / Register</button>
                  </div>
                </div>
              </div>

              <!-- AniList Sync Integration Panel -->
              <div :class="['anilist-integrator', { 'is-connected': aniListConnected }]">
                <div class="integrator-header">
                  <div class="integrator-hero">
                    <template v-if="aniListConnected">
                      <div class="integrator-avatar-wrapper">
                        <img class="integrator-avatar" :src="aniListUser.avatar || '/avatar-fallback.svg'" :alt="aniListUser.name">
                        <div class="integrator-pulse-ring"></div>
                        <div class="integrator-badge">
                          <svg viewBox="0 0 24 24" fill="currentColor" class="anilist-check">
                            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"></path>
                          </svg>
                        </div>
                      </div>
                      <div class="integrator-title">
                        <h3>{{ aniListUser.name }}</h3>
                        <p class="anilist-stats-text">
                          <span class="font-bold text-[var(--foreground)]">{{ aniListUser.animeCount }}</span> Anime
                          <span class="mx-1 opacity-40">•</span>
                          <span class="font-bold text-[var(--foreground)]">{{ aniListUser.episodeCount }}</span> Eps
                        </p>
                      </div>
                    </template>

                    <template v-else>
                      <div class="integrator-logo-wrapper">
                        <img src="/anilist.svg" alt="AniList" class="integrator-logo-img">
                      </div>
                      <div class="integrator-title">
                        <h3>AniList Sync</h3>
                        <p class="anilist-stats-text" style="font-size: 13px;">Optional — local tracking enabled by default</p>
                      </div>
                    </template>
                  </div>

                  <div class="integrator-actions">
                    <button v-if="aniListConnected" @click="disconnectAniList" class="btn-ghost-danger" title="Disconnect AniList">
                      Disconnect
                    </button>
                    <button v-else @click="connectAniList" class="btn-primary" title="Connect AniList">
                      Connect
                    </button>
                  </div>
                </div>
              </div>

              <!-- Alternate Mirrors (Vercel & Cloudflare Workers) -->
              <div class="sync-info-card">
                <h4>Website Mirrors &amp; Alternate Link</h4>
                <p style="margin-bottom: 14px;">Access Kuroto on either Vercel or the Cloudflare Workers alternate link. Your Kuroto account and settings stay synced across both.</p>
                <div class="flex flex-col gap-3">
                  <div class="apple-inset flex flex-wrap items-center justify-between gap-2 rounded-2xl px-4 py-3">
                    <div class="min-w-0">
                      <div class="text-[11px] font-bold uppercase tracking-wider text-[var(--muted-foreground)]">Primary (Vercel)</div>
                      <a :href="primarySiteUrl" target="_blank" rel="noopener noreferrer" class="truncate text-sm font-medium text-[var(--foreground)] hover:text-primary">{{ primarySiteUrl }}</a>
                    </div>
                    <button type="button" @click="copyMirrorUrl(primarySiteUrl, 'vercel')" class="btn-primary">
                      {{ copiedTarget === 'vercel' ? 'Copied!' : 'Copy Link' }}
                    </button>
                  </div>
                  <div class="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-primary/30 bg-primary/10 px-4 py-3">
                    <div class="min-w-0">
                      <div class="text-[11px] font-bold uppercase tracking-wider text-primary">Alternate Mirror (Cloudflare)</div>
                      <a :href="cloudflareMirrorUrl" target="_blank" rel="noopener noreferrer" class="truncate text-sm font-medium text-[var(--foreground)] hover:text-primary">{{ cloudflareMirrorUrl }}</a>
                    </div>
                    <div class="flex items-center gap-2">
                      <button type="button" @click="copyMirrorUrl(cloudflareMirrorUrl, 'cf')" class="btn-primary">
                        {{ copiedTarget === 'cf' ? 'Copied!' : 'Copy Cloudflare Link' }}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Core Explanatory Panel Details -->
              <div class="sync-info-card">
                <h4>About Sync</h4>
                <p>Your watch and reading progress, watchlist, and player preferences save in your browser automatically, sync cleanly with a Kuroto username &amp; password account on Vercel, or optionally connect with AniList.</p>
                <div class="sync-features">
                  <div class="sync-feature">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"></path><path d="M21 3v5h-5"></path><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"></path><path d="M8 16H3v5"></path></svg>
                    <span>Cross-episode &amp; cross-anime preference persistence</span>
                  </div>
                  <div class="sync-feature">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"></path><path d="M21 3v5h-5"></path><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"></path><path d="M8 16H3v5"></path></svg>
                    <span>Vercel Blob &amp; Cache account backup + Cloudflare Mirror</span>
                  </div>
                </div>
              </div>

              <!-- Backup Options -->
              <div class="sync-info-card" style="padding-bottom: 24px; margin-bottom: 24px;">
                <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-primary"><path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"></path><path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7"></path><path d="M7 3v4a1 1 0 0 0 1 1h7"></path></svg>
                  <h4 style="margin: 0; font-size: 16px;">Data Management</h4>
                </div>
                <p class="data-col-desc" style="margin-bottom: 24px;">Export your watchlist for backup or migrate your data by importing it into Kuroto.</p>

                <div class="format-cards-grid animate-fade-in">
                  <!-- Native JSON Layout -->
                  <div class="format-card">
                    <div class="fc-header">
                      <div class="fc-icon">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"></path><path d="M14 2v5a1 1 0 0 0 1 1h5"></path><path d="M10 9H8"></path><path d="M16 13H8"></path><path d="M16 17H8"></path></svg>
                      </div>
                      <div class="fc-info">
                        <div class="fc-title">JSON (Kuroto)</div>
                        <div class="fc-desc">Native format with full profile data.</div>
                      </div>
                    </div>
                    <div class="apple-segmented my-2 w-full">
                      <button @click="toggleFormatMode('json', 'export')" :class="['apple-segment flex-1', { 'is-active': syncFormats.json.mode === 'export' }]">Export</button>
                      <button @click="toggleFormatMode('json', 'import')" :class="['apple-segment flex-1', { 'is-active': syncFormats.json.mode === 'import' }]">Import</button>
                    </div>
                    <button @click="handleSyncAction('json')" class="btn-primary" style="width: 100%; justify-content: center;">
                      {{ syncFormats.json.mode === 'export' ? 'Download' : 'Upload' }}
                    </button>
                  </div>

                  <!-- MAL XML Schema Layout -->
                  <div class="format-card">
                    <div class="fc-header">
                      <div class="fc-icon">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"></path><path d="M14 2v5a1 1 0 0 0 1 1h5"></path><path d="M10 9H8"></path><path d="M16 13H8"></path><path d="M16 17H8"></path></svg>
                      </div>
                      <div class="fc-info">
                        <div class="fc-title">XML (MyAnimeList)</div>
                        <div class="fc-desc">Standard schema for tracker compatibility.</div>
                      </div>
                    </div>
                    <div class="apple-segmented my-2 w-full">
                      <button @click="toggleFormatMode('xml', 'export')" :class="['apple-segment flex-1', { 'is-active': syncFormats.xml.mode === 'export' }]">Export</button>
                      <button @click="toggleFormatMode('xml', 'import')" :class="['apple-segment flex-1', { 'is-active': syncFormats.xml.mode === 'import' }]">Import</button>
                    </div>
                    <button @click="handleSyncAction('xml')" class="btn-primary" style="width: 100%; justify-content: center;">
                      {{ syncFormats.xml.mode === 'export' ? 'Download' : 'Upload' }}
                    </button>
                  </div>

                  <!-- Plain TXT Layout -->
                  <div class="format-card">
                    <div class="fc-header">
                      <div class="fc-icon">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"></path><path d="M14 2v5a1 1 0 0 0 1 1h5"></path><path d="M10 9H8"></path><path d="M16 13H8"></path><path d="M16 17H8"></path></svg>
                      </div>
                      <div class="fc-info">
                        <div class="fc-title">Plain Text</div>
                        <div class="fc-desc">Simple list format for Kuroto.</div>
                      </div>
                    </div>
                    <div class="apple-segmented my-2 w-full">
                      <button @click="toggleFormatMode('txt', 'export')" :class="['apple-segment flex-1', { 'is-active': syncFormats.txt.mode === 'export' }]">Export</button>
                      <button @click="toggleFormatMode('txt', 'import')" :class="['apple-segment flex-1', { 'is-active': syncFormats.txt.mode === 'import' }]">Import</button>
                    </div>
                    <button @click="handleSyncAction('txt')" class="btn-primary" style="width: 100%; justify-content: center;">
                      {{ syncFormats.txt.mode === 'export' ? 'Download' : 'Upload' }}
                    </button>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </section>
        </div>
      </div>
    </div>
  </main>
</template>

<style scoped>
.toggle-switch {
  display: inline-flex;
  width: 44px;
  height: 26px;
  background: var(--apple-fill-hover, rgba(120, 120, 128, 0.25));
  border: 1px solid var(--border);
  border-radius: 999px;
  position: relative;
  align-items: center;
  padding: 2px;
  transition: background-color 0.22s ease, border-color 0.22s ease;
}
.toggle-switch.active {
  background: var(--primary, #dc2626);
  border-color: var(--primary, #dc2626);
}
.toggle-thumb {
  width: 20px;
  height: 20px;
  background: #ffffff;
  border-radius: 50%;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.24);
  transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
}
.toggle-thumb.active {
  transform: translateX(18px);
}
.status-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-left: 4px;
}
.sync-control {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 10px;
}
.sync-slider {
  flex: 1;
  -webkit-appearance: none;
  appearance: none;
  height: 4px;
  border-radius: 999px;
  outline: none;
  cursor: pointer;
  transition: background 0.15s ease;
}
.sync-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #ffffff;
  border: 2px solid var(--primary, #dc2626);
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.25);
}
.sync-slider::-moz-range-thumb {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #ffffff;
  border: 2px solid var(--primary, #dc2626);
  cursor: pointer;
}
.sync-value {
  min-width: 38px;
  text-align: right;
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--primary, #dc2626);
}
.toggle-label {
  margin-left: 10px;
  color: var(--muted-foreground);
  font-size: 12px;
  font-weight: 600;
}
.scroll-indicators {
  position: fixed;
  right: 14px;
  top: 50%;
  z-index: 60;
  display: flex;
  flex-direction: column;
  gap: 9px;
  transform: translateY(-50%);
}
.scroll-dot {
  width: 4px;
  height: 14px;
  border: 0;
  border-radius: 999px;
  background: var(--border);
  transition: transform .2s, background .2s, height .2s;
}
.scroll-dot.active { background: var(--primary, #dc2626); height: 22px; transform: scaleX(1.2); }

.settings-pages {
  position: relative;
  overflow: hidden;
  transition: height 0.55s cubic-bezier(0.65, 0, 0.35, 1);
}
.settings-section {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  transition: transform 0.55s cubic-bezier(0.65, 0, 0.35, 1);
  pointer-events: none;
}
.settings-section.is-active {
  pointer-events: auto;
}
</style>
