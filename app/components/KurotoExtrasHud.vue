<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useAuth } from '~/composables/useAuth'
import { useThemeMode } from '~/composables/useThemeMode'
import { useSeasonEffects } from '~/composables/useSeasonEffects'

const route = useRoute()
const router = useRouter()
const { localLoggedIn, openLoginModal } = useAuth()
const { themeMode, setThemeMode, toggleThemeMode } = useThemeMode()
const { seasonSetting, activeSeason, SEASON_OPTIONS, setSeasonMode } = useSeasonEffects()

const showShortcuts = ref(false)
const showEpisodeChat = ref(false)

const epMessages = ref([])
const epText = ref('')
const loadingEpChat = ref(false)
const postingEp = ref(false)
const sharePartyFeedback = ref('')
const backupFeedback = ref('')

const animeRoomId = computed(() => {
  const parts = String(route.path || '').split('/').filter(Boolean)
  if (parts[0] === 'anime' && /^[0-9]{1,10}$/.test(parts[1] || '')) {
    const id = parts[1]
    const ep = /^[0-9]{1,5}$/.test(parts[2] || '') ? parts[2] : ''
    return ep ? `anime:${id}:${ep}` : `anime:${id}`
  }
  return null
})

const isAnimePage = computed(() => Boolean(animeRoomId.value))

async function rollRandomAnime() {
  try {
    const res = await $fetch('/api/random')
    if (res?.id) {
      showShortcuts.value = false
      router.push(`/anime/${res.id}`)
    }
  } catch {}
}

async function fetchEpisodeChat() {
  if (!animeRoomId.value) return
  loadingEpChat.value = epMessages.value.length === 0
  try {
    const res = await $fetch(`/api/social/chat?room=${encodeURIComponent(animeRoomId.value)}`)
    epMessages.value = Array.isArray(res?.messages) ? res.messages : []
  } catch {} finally {
    loadingEpChat.value = false
  }
}

async function sendEpisodeComment() {
  if (postingEp.value || !epText.value.trim() || !animeRoomId.value) return
  if (!localLoggedIn.value) {
    openLoginModal('register')
    return
  }
  postingEp.value = true
  try {
    await $fetch('/api/social/chat', {
      method: 'POST',
      body: {
        action: 'send',
        room: animeRoomId.value,
        text: epText.value.trim()
      }
    })
    epText.value = ''
    await fetchEpisodeChat()
  } catch {} finally {
    postingEp.value = false
  }
}

async function shareToWatchParty() {
  if (!localLoggedIn.value) {
    openLoginModal('register')
    return
  }
  const titleClean = (typeof document !== 'undefined' ? document.title : 'Watch Together')
    .replace(/\s*\|\s*Kuroto.*$/i, '')
    .replace(/\s*-\s*Kuroto.*$/i, '')
    .trim() || 'Kuroto Watch Party'
  try {
    await $fetch('/api/social/chat', {
      method: 'POST',
      body: {
        action: 'send',
        room: 'channel:watchparty',
        text: `Come watch ${titleClean} together!`,
        animeShare: {
          title: titleClean,
          url: route.fullPath || '/home'
        }
      }
    })
    sharePartyFeedback.value = 'Posted to #watch-party!'
    setTimeout(() => { sharePartyFeedback.value = '' }, 3000)
  } catch {}
}

function exportBackupJson() {
  if (typeof window === 'undefined') return
  try {
    const keys = [
      'kuroto:profile',
      'kuroto:player-prefs',
      'kuroto:watchlist',
      'kuroto:progress',
      'kuroto:ratings',
      'kuroto:theme-mode',
      'kuroto:season-mode'
    ]
    const payload = {}
    for (const k of keys) {
      const val = window.localStorage.getItem(k)
      if (val) {
        try { payload[k] = JSON.parse(val) } catch { payload[k] = val }
      }
    }
    const blob = new Blob([JSON.stringify({ app: 'Kuroto', exportedAt: Date.now(), data: payload }, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `kuroto-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
    backupFeedback.value = 'Backup downloaded!'
  } catch {
    backupFeedback.value = 'Could not export backup.'
  }
}

function handleImportFile(event) {
  const file = event?.target?.files?.[0]
  if (!file || typeof window === 'undefined') return
  const reader = new FileReader()
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result || '{}'))
      const data = parsed?.data || {}
      for (const [k, v] of Object.entries(data)) {
        if (k.startsWith('kuroto:')) {
          window.localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v))
        }
      }
      window.dispatchEvent(new CustomEvent('kuroto:profile-updated'))
      backupFeedback.value = 'Backup restored! Reload page to apply everywhere.'
    } catch {
      backupFeedback.value = 'Invalid backup JSON file.'
    }
  }
  reader.readAsText(file)
}

function handleGlobalKeys(e) {
  const tag = String(e.target?.tagName || '').toLowerCase()
  const editable = e.target?.isContentEditable || tag === 'input' || tag === 'textarea' || tag === 'select'
  if (editable) return
  if (e.key === '?' || (e.shiftKey && e.key === '/')) {
    e.preventDefault()
    showShortcuts.value = !showShortcuts.value
  } else if (e.key === 'Escape') {
    showShortcuts.value = false
    showEpisodeChat.value = false
  }
}

function onOpenShortcutsEvent() {
  showShortcuts.value = true
}

watch([showEpisodeChat, animeRoomId], ([open, room]) => {
  if (open && room) {
    epMessages.value = []
    fetchEpisodeChat()
  }
})

onMounted(() => {
  window.addEventListener('keydown', handleGlobalKeys)
  window.addEventListener('kuroto:open-shortcuts', onOpenShortcutsEvent)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleGlobalKeys)
  window.removeEventListener('kuroto:open-shortcuts', onOpenShortcutsEvent)
})
</script>

<template>
  <div>
    <!-- Floating Episode Chat Pill on Anime/Episode Pages -->
    <div v-if="isAnimePage" class="fixed bottom-24 right-4 z-[60] flex items-center gap-2 lg:bottom-5">
      <button
        type="button"
        class="apple-pill flex items-center gap-2 px-4 py-2 text-xs font-semibold shadow-lg"
        @click="showEpisodeChat = !showEpisodeChat"
      >
        <span>💬</span>
        <span>Episode Chat</span>
      </button>
    </div>

    <!-- Apple Messages Style Episode Discussion Drawer -->
    <div
      v-if="showEpisodeChat && isAnimePage"
      class="apple-popover fixed inset-y-3 right-3 z-[10001] flex w-[calc(100%-1.5rem)] max-w-sm flex-col rounded-[26px]"
    >
      <div class="flex items-center justify-between border-b border-[var(--border)] p-4">
        <div>
          <h3 class="text-sm font-bold text-[var(--foreground)]">💬 Episode Discussion</h3>
          <p class="text-[11px] text-[var(--muted-foreground)]">Room: {{ animeRoomId }}</p>
        </div>
        <div class="flex items-center gap-2">
          <button
            type="button"
            class="apple-chip px-2.5 py-1 text-[11px] font-semibold text-primary"
            @click="shareToWatchParty"
          >
            🎉 Watch Party
          </button>
          <button
            type="button"
            class="flex size-7 items-center justify-center rounded-full bg-[var(--apple-fill)] text-xs font-bold text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            @click="showEpisodeChat = false"
          >
            ✕
          </button>
        </div>
      </div>

      <p v-if="sharePartyFeedback" class="bg-emerald-500/15 px-4 py-2 text-xs font-semibold text-emerald-500">
        {{ sharePartyFeedback }}
      </p>

      <div class="flex-1 overflow-y-auto p-4 space-y-3">
        <div v-if="loadingEpChat" class="py-10 text-center text-xs text-[var(--muted-foreground)]">Loading comments...</div>
        <div v-else-if="!epMessages.length" class="py-12 text-center text-xs text-[var(--muted-foreground)]">
          No comments on this episode yet. Drop the first reaction!
        </div>
        <div
          v-for="m in epMessages"
          :key="m.id"
          class="apple-inset rounded-2xl p-3"
        >
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold text-[var(--foreground)]">{{ m.authorName || m.author }}</span>
            <span class="text-[10px] text-[var(--muted-foreground)]">{{ new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }}</span>
          </div>
          <p class="mt-1 text-xs leading-relaxed text-[var(--foreground)]">{{ m.text }}</p>
        </div>
      </div>

      <form class="border-t border-[var(--border)] p-3 flex gap-2" @submit.prevent="sendEpisodeComment">
        <input
          v-model="epText"
          type="text"
          placeholder="Message episode chat..."
          class="apple-input flex-1 px-3.5 py-2 text-xs"
        />
        <button
          type="submit"
          :disabled="postingEp"
          class="apple-btn-primary px-4 py-2 text-xs"
        >
          Send
        </button>
      </form>
    </div>

    <!-- macOS Control Center Power Tools, Appearance & Seasons Sheet -->
    <div
      v-if="showShortcuts"
      class="fixed inset-0 z-[10002] flex items-center justify-center bg-black/45 p-4 backdrop-blur-md"
      @click.self="showShortcuts = false"
    >
      <div class="apple-popover max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[28px] p-6">
        <div class="flex items-center justify-between border-b border-[var(--border)] pb-3.5">
          <div>
            <h2 class="text-lg font-bold tracking-tight text-[var(--foreground)]">Kuroto Control Center</h2>
            <p class="text-xs text-[var(--muted-foreground)]">Appearance, seasonal effects, shortcuts &amp; backup</p>
          </div>
          <button
            type="button"
            class="flex size-8 items-center justify-center rounded-full bg-[var(--apple-fill)] text-xs font-bold text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            @click="showShortcuts = false"
          >
            ✕
          </button>
        </div>

        <!-- Apple Appearance Mode Switcher -->
        <div class="mt-4 flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--apple-surface-subtle)] p-3.5">
          <div>
            <p class="text-xs font-bold text-[var(--foreground)]">Appearance</p>
            <p class="text-[11px] text-[var(--muted-foreground)]">Cupertino translucent material for Light &amp; Dark</p>
          </div>
          <div class="apple-segmented">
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
              :class="{ 'is-active': themeMode === 'dark' }"
              @click="setThemeMode('dark')"
            >
              🌙 Dark
            </button>
          </div>
        </div>

        <!-- Seasonal & Holiday Effects Switcher -->
        <div class="mt-4">
          <div class="flex items-center justify-between">
            <p class="text-xs font-bold uppercase tracking-wider text-[var(--muted-foreground)]">Seasonal &amp; Holiday Effects</p>
            <span class="rounded-full bg-[var(--accent)] px-2.5 py-0.5 text-[11px] font-bold text-primary capitalize">{{ activeSeason }}</span>
          </div>
          <div class="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <button
              v-for="opt in SEASON_OPTIONS"
              :key="opt.id"
              type="button"
              class="flex flex-col items-start rounded-2xl border p-2.5 text-left transition-all"
              :class="seasonSetting === opt.id
                ? 'border-primary bg-[var(--accent)] text-[var(--foreground)] shadow-sm'
                : 'border-[var(--border)] bg-[var(--apple-surface-subtle)] text-[var(--foreground)] hover:bg-[var(--apple-fill)]'"
              @click="setSeasonMode(opt.id)"
            >
              <span class="text-lg">{{ opt.icon }}</span>
              <span class="mt-1 text-xs font-semibold">{{ opt.label }}</span>
            </button>
          </div>
        </div>

        <div class="mt-4 grid grid-cols-2 gap-2 text-xs">
          <div class="apple-inset flex items-center justify-between rounded-2xl px-3.5 py-2.5">
            <span class="font-medium text-[var(--foreground)]">Quick Search</span>
            <kbd class="kbd-chip c-a8yjwc">⌘/Ctrl + S</kbd>
          </div>
          <div class="apple-inset flex items-center justify-between rounded-2xl px-3.5 py-2.5">
            <span class="font-medium text-[var(--foreground)]">Control Center</span>
            <kbd class="kbd-chip c-a8yjwc">?</kbd>
          </div>
          <div class="apple-inset flex items-center justify-between rounded-2xl px-3.5 py-2.5">
            <span class="font-medium text-[var(--foreground)]">Play / Pause</span>
            <kbd class="kbd-chip c-a8yjwc">Space / K</kbd>
          </div>
          <div class="apple-inset flex items-center justify-between rounded-2xl px-3.5 py-2.5">
            <span class="font-medium text-[var(--foreground)]">Fullscreen / Mute</span>
            <kbd class="kbd-chip c-a8yjwc">F / M</kbd>
          </div>
        </div>

        <div class="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            class="apple-btn-primary flex-1 py-2.5 text-xs"
            @click="rollRandomAnime"
          >
            🎲 Random Anime
          </button>
          <button
            type="button"
            class="apple-btn-secondary px-4 py-2.5 text-xs"
            @click="toggleThemeMode"
          >
            {{ themeMode === 'light' ? '🌙 Dark Mode' : '☀️ Light Mode' }}
          </button>
          <NuxtLink
            to="/chat"
            class="apple-btn-secondary px-4 py-2.5 text-xs"
            @click="showShortcuts = false"
          >
            💬 Chat
          </NuxtLink>
        </div>

        <div class="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--apple-surface-subtle)] p-4">
          <p class="text-xs font-bold text-[var(--foreground)]">Portable Account &amp; Watchlist Backup</p>
          <p class="mt-0.5 text-[11px] text-[var(--muted-foreground)]">Export or restore your watchlist, progress, settings, and profile card locally anytime.</p>
          <div class="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              class="apple-btn-secondary px-3.5 py-1.5 text-xs"
              @click="exportBackupJson"
            >
              ⬇ Export JSON
            </button>
            <label class="apple-btn-secondary cursor-pointer px-3.5 py-1.5 text-xs">
              ⬆ Restore JSON
              <input type="file" accept=".json,application/json" class="hidden" @change="handleImportFile" />
            </label>
          </div>
          <p v-if="backupFeedback" class="mt-2 text-xs font-semibold text-emerald-500">{{ backupFeedback }}</p>
        </div>
      </div>
    </div>
  </div>
</template>
