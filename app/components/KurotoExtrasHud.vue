<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useAuth } from '~/composables/useAuth'
import { useThemeMode } from '~/composables/useThemeMode'
import { useSeasonEffects } from '~/composables/useSeasonEffects'

const route = useRoute()
const router = useRouter()
const { localLoggedIn, openLoginModal } = useAuth()
const { themeMode, toggleThemeMode } = useThemeMode()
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
    <!-- Floating Episode Chat & Watch Party Pill on Anime/Episode Pages -->
    <div v-if="isAnimePage" class="fixed bottom-20 right-4 z-[60] flex items-center gap-2 lg:bottom-5">
      <button
        type="button"
        class="kuroto-glass flex items-center gap-2 rounded-full px-4 py-2 text-xs font-extrabold transition-all hover:border-red-500/50 hover:scale-105"
        @click="showEpisodeChat = !showEpisodeChat"
      >
        <span>💬</span>
        <span>Episode Chat</span>
      </button>
    </div>

    <!-- Episode Discussion & Watch Party Drawer -->
    <div
      v-if="showEpisodeChat && isAnimePage"
      class="kuroto-glass fixed inset-y-0 right-0 z-[10001] flex w-full max-w-sm flex-col rounded-none border-y-0 border-r-0"
    >
      <div class="flex items-center justify-between border-b border-white/10 p-4">
        <div>
          <h3 class="text-sm font-extrabold">💬 Episode Discussion</h3>
          <p class="text-[11px] text-zinc-400">Room: {{ animeRoomId }}</p>
        </div>
        <div class="flex items-center gap-2">
          <button
            type="button"
            class="rounded-xl bg-red-600/20 border border-red-500/40 px-2.5 py-1 text-[11px] font-bold text-red-400 hover:bg-red-600 hover:text-white"
            @click="shareToWatchParty"
          >
            🎉 Watch Party
          </button>
          <button
            type="button"
            class="rounded-lg px-2 py-1 text-xs font-bold text-zinc-400 hover:text-white"
            @click="showEpisodeChat = false"
          >
            ✕
          </button>
        </div>
      </div>

      <p v-if="sharePartyFeedback" class="bg-emerald-500/15 px-4 py-2 text-xs font-bold text-emerald-400">
        {{ sharePartyFeedback }}
      </p>

      <div class="flex-1 overflow-y-auto p-4 space-y-3">
        <div v-if="loadingEpChat" class="py-10 text-center text-xs text-zinc-400">Loading comments...</div>
        <div v-else-if="!epMessages.length" class="py-12 text-center text-xs text-zinc-400">
          No comments on this episode yet. Drop the first reaction!
        </div>
        <div
          v-for="m in epMessages"
          :key="m.id"
          class="rounded-2xl border border-white/10 bg-white/[0.04] p-3"
        >
          <div class="flex items-center justify-between">
            <span class="text-xs font-extrabold">{{ m.authorName || m.author }}</span>
            <span class="text-[10px] text-zinc-500">{{ new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }}</span>
          </div>
          <p class="mt-1 text-xs leading-relaxed">{{ m.text }}</p>
        </div>
      </div>

      <form class="border-t border-white/10 p-3 flex gap-2" @submit.prevent="sendEpisodeComment">
        <input
          v-model="epText"
          type="text"
          placeholder="Comment on this episode..."
          class="flex-1 rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-white placeholder-zinc-500"
        />
        <button
          type="submit"
          :disabled="postingEp"
          class="rounded-xl bg-gradient-to-r from-red-600 to-rose-600 px-3.5 py-2 text-xs font-extrabold text-white"
        >
          Send
        </button>
      </form>
    </div>

    <!-- Global Seasonal Effects, Shortcuts & Backup Modal -->
    <div
      v-if="showShortcuts"
      class="fixed inset-0 z-[10002] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      @click.self="showShortcuts = false"
    >
      <div class="kuroto-glass max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl p-6">
        <div class="flex items-center justify-between border-b border-white/10 pb-3">
          <div>
            <h2 class="text-lg font-extrabold">Kuroto Power Tools &amp; Seasons</h2>
            <p class="text-xs text-zinc-400">Holiday themes, Dark/Light mode, shortcuts &amp; backup</p>
          </div>
          <button type="button" class="rounded-xl px-2.5 py-1 text-xs font-bold text-zinc-400 hover:text-white" @click="showShortcuts = false">✕</button>
        </div>

        <!-- Seasonal & Holiday Effects Switcher -->
        <div class="mt-4">
          <div class="flex items-center justify-between">
            <p class="text-xs font-extrabold uppercase tracking-wider text-zinc-300">Seasonal &amp; Holiday Effects</p>
            <span class="text-[11px] font-bold text-red-400">Active: {{ activeSeason }}</span>
          </div>
          <div class="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <button
              v-for="opt in SEASON_OPTIONS"
              :key="opt.id"
              type="button"
              class="flex flex-col items-start rounded-xl border p-2.5 text-left transition-all"
              :class="seasonSetting === opt.id
                ? 'border-red-500 bg-red-600/20 shadow-sm shadow-red-600/30'
                : 'border-white/10 bg-white/[0.04] hover:border-red-500/40'"
              @click="setSeasonMode(opt.id)"
            >
              <span class="text-lg">{{ opt.icon }}</span>
              <span class="mt-1 text-xs font-bold">{{ opt.label }}</span>
            </button>
          </div>
        </div>

        <div class="mt-4 grid grid-cols-2 gap-2 text-xs">
          <div class="flex items-center justify-between rounded-xl border border-white/10 bg-black/30 px-3 py-2">
            <span class="text-zinc-300">Quick Search</span>
            <kbd class="rounded bg-white/10 px-2 py-0.5 font-mono font-bold">⌘/Ctrl + S</kbd>
          </div>
          <div class="flex items-center justify-between rounded-xl border border-white/10 bg-black/30 px-3 py-2">
            <span class="text-zinc-300">Shortcuts Menu</span>
            <kbd class="rounded bg-white/10 px-2 py-0.5 font-mono font-bold">?</kbd>
          </div>
          <div class="flex items-center justify-between rounded-xl border border-white/10 bg-black/30 px-3 py-2">
            <span class="text-zinc-300">Play / Pause</span>
            <kbd class="rounded bg-white/10 px-2 py-0.5 font-mono font-bold">Space / K</kbd>
          </div>
          <div class="flex items-center justify-between rounded-xl border border-white/10 bg-black/30 px-3 py-2">
            <span class="text-zinc-300">Fullscreen / Mute</span>
            <kbd class="rounded bg-white/10 px-2 py-0.5 font-mono font-bold">F / M</kbd>
          </div>
        </div>

        <div class="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            class="flex-1 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 py-2.5 text-xs font-extrabold text-white shadow-lg shadow-red-600/30 hover:brightness-110"
            @click="rollRandomAnime"
          >
            🎲 Random Anime
          </button>
          <button
            type="button"
            class="kuroto-glass rounded-xl px-4 py-2.5 text-xs font-bold"
            @click="toggleThemeMode"
          >
            {{ themeMode === 'light' ? '🌙 Dark Mode' : '☀️ Light Mode' }}
          </button>
          <NuxtLink
            to="/chat"
            class="kuroto-glass rounded-xl px-4 py-2.5 text-xs font-bold"
            @click="showShortcuts = false"
          >
            💬 Chat
          </NuxtLink>
        </div>

        <div class="mt-4 rounded-2xl border border-white/10 bg-black/35 p-3.5">
          <p class="text-xs font-extrabold">Portable Account &amp; Watchlist Backup</p>
          <p class="mt-0.5 text-[11px] text-zinc-400">Export or restore your watchlist, progress, settings, and profile card locally anytime.</p>
          <div class="mt-2.5 flex flex-wrap gap-2">
            <button
              type="button"
              class="kuroto-glass rounded-xl px-3 py-1.5 text-xs font-bold hover:border-red-500/40"
              @click="exportBackupJson"
            >
              ⬇ Export JSON
            </button>
            <label class="kuroto-glass cursor-pointer rounded-xl px-3 py-1.5 text-xs font-bold hover:border-red-500/40">
              ⬆ Restore JSON
              <input type="file" accept=".json,application/json" class="hidden" @change="handleImportFile" />
            </label>
          </div>
          <p v-if="backupFeedback" class="mt-2 text-xs font-semibold text-emerald-400">{{ backupFeedback }}</p>
        </div>
      </div>
    </div>
  </div>
</template>
