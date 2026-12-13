<template>
  <div ref="containerRef" class="relative z-40 mx-auto mb-6 w-full max-w-4xl px-4 sm:px-6">
    <form @submit.prevent="submitSearch" class="relative w-full">
      <div
        class="relative flex items-center gap-2 overflow-hidden rounded-xl border border-white/15 bg-[#0a0a0a]/90 px-3 py-1.5 shadow-xl shadow-black/60 backdrop-blur-xl transition-all focus-within:border-primary/70 focus-within:bg-black"
      >
        <div class="pl-1 text-zinc-400">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
            class="text-primary"
          >
            <path d="m21 21-4.34-4.34" />
            <circle cx="11" cy="11" r="8" />
          </svg>
        </div>

        <input
          ref="inputRef"
          v-model="query"
          type="text"
          :placeholder="mode === 'anime' ? 'Search anime on Kuroto...' : 'Search manga on Kuroto...'"
          class="w-full border-none bg-transparent py-2.5 text-sm text-white placeholder:text-zinc-500 focus:ring-0 focus:outline-none sm:text-base"
          autocomplete="off"
          @focus="isOpen = true"
        />

        <button
          v-if="query.length > 0"
          type="button"
          aria-label="Clear search"
          class="rounded-md p-1.5 text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
          @click="clearQuery"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>

        <div class="hidden items-center rounded-lg border border-white/10 bg-white/5 p-0.5 sm:flex">
          <button
            type="button"
            class="rounded-md px-2.5 py-1 text-xs font-semibold transition-colors"
            :class="mode === 'anime' ? 'bg-primary text-white shadow' : 'text-zinc-400 hover:text-white'"
            @click="switchMode('anime')"
          >
            Anime
          </button>
          <button
            type="button"
            class="rounded-md px-2.5 py-1 text-xs font-semibold transition-colors"
            :class="mode === 'manga' ? 'bg-primary text-white shadow' : 'text-zinc-400 hover:text-white'"
            @click="switchMode('manga')"
          >
            Manga
          </button>
        </div>

        <button
          type="submit"
          class="shrink-0 rounded-lg bg-primary px-4 py-2 text-xs font-bold tracking-wider text-white uppercase shadow-md shadow-primary/30 transition-all hover:bg-primary/90 sm:text-sm"
        >
          Search
        </button>
      </div>

      <div
        v-if="isOpen && query.trim()"
        class="absolute top-full right-0 left-0 z-50 mt-2 overflow-hidden rounded-xl border border-white/15 bg-[#0a0a0a]/98 shadow-2xl shadow-black/80 backdrop-blur-2xl"
      >
        <div v-if="loading" class="flex items-center justify-center py-6">
          <div class="h-6 w-6 animate-spin rounded-full border-2 border-zinc-700 border-t-primary" />
        </div>

        <ul v-else class="flex max-h-[340px] flex-col overflow-y-auto">
          <template v-if="results.length > 0">
            <li v-for="item in results" :key="`${mode}-${item.id}`" class="border-b border-white/5 last:border-b-0">
              <NuxtLink
                :to="mode === 'anime' ? `/anime/${item.id}` : `/manga/${item.slug || item.id}`"
                class="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-white/5"
                @click="isOpen = false"
              >
                <img
                  v-if="item.cover"
                  :src="item.cover"
                  :alt="item.title"
                  loading="lazy"
                  class="h-12 w-9 shrink-0 rounded bg-zinc-800 object-cover"
                />
                <div class="min-w-0 flex-1">
                  <p class="truncate text-sm font-medium text-white">{{ item.title }}</p>
                  <p class="truncate text-xs text-zinc-400">{{ item.meta }}</p>
                </div>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="shrink-0 text-zinc-500">
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </NuxtLink>
            </li>
            <li class="border-t border-white/5">
              <button
                type="button"
                class="flex w-full items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/10"
                @click="submitSearch"
              >
                View all {{ mode }} results →
              </button>
            </li>
          </template>
          <li v-else class="px-4 py-5 text-center text-sm text-zinc-400">
            No {{ mode }} found for "{{ query.trim() }}"
          </li>
        </ul>
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const config = useRuntimeConfig()
const MANGA_SEARCH_ENDPOINT = `${config.public.mangaVaultApiBase}/atsu/search`

const query = ref('')
const mode = ref('anime')
const results = ref([])
const loading = ref(false)
const isOpen = ref(false)
const containerRef = ref(null)
const inputRef = ref(null)
let debounceTimer = null

async function runSearch(q) {
  const trimmed = q.trim()
  if (!trimmed) {
    results.value = []
    return
  }
  loading.value = true
  try {
    if (mode.value === 'anime') {
      const data = await $fetch(`/api/search?q=${encodeURIComponent(trimmed)}&type=anime`)
      results.value = (data?.media || []).slice(0, 5).map(item => ({
        id: item.id,
        title: item.title?.english || item.title?.userPreferred || item.title?.romaji || 'Untitled',
        cover: item.coverImage?.large || '',
        meta: [item.format || 'TV', item.status, item.seasonYear].filter(Boolean).join(' · ')
      }))
    } else {
      const data = await $fetch(`${MANGA_SEARCH_ENDPOINT}?q=${encodeURIComponent(trimmed)}&limit=5`)
      const list = data?.items || data?.results || data?.media || []
      results.value = list.slice(0, 5).map(item => ({
        id: item.id || item.slug,
        slug: item.slug || item.id,
        title: item.title?.english || item.title?.romaji || item.title || item.name || 'Untitled',
        cover: item.cover || item.poster || item.image || item.coverImage?.large || '',
        meta: [item.type || 'Manga', item.status].filter(Boolean).join(' · ')
      }))
    }
  } catch {
    results.value = []
  } finally {
    loading.value = false
  }
}

watch(query, (val) => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => runSearch(val), 250)
})

function switchMode(next) {
  if (mode.value === next) return
  mode.value = next
  if (query.value.trim()) runSearch(query.value)
}

function clearQuery() {
  query.value = ''
  results.value = []
  inputRef.value?.focus()
}

function submitSearch() {
  const q = query.value.trim()
  isOpen.value = false
  if (mode.value === 'manga') {
    router.push(q ? { path: '/manga/search', query: { q } } : { path: '/manga/search' })
  } else {
    router.push(q ? { path: '/search', query: { q } } : { path: '/search' })
  }
}

function handleClickOutside(evt) {
  if (containerRef.value && !containerRef.value.contains(evt.target)) {
    isOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside)
  clearTimeout(debounceTimer)
})
</script>
