<template>
  <div ref="containerRef" class="relative z-40 mx-auto mb-8 w-full max-w-3xl px-4 sm:px-6">
    <form @submit.prevent="submitSearch" class="relative w-full">
      <div
        class="apple-sheet relative flex items-center gap-2 rounded-full px-3 py-1 transition-all focus-within:ring-2 focus-within:ring-[color-mix(in_srgb,var(--primary)_35%,transparent)]"
      >
        <div class="pl-2 text-[var(--muted-foreground)]">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="m21 21-4.34-4.34" />
            <circle cx="11" cy="11" r="8" />
          </svg>
        </div>

        <input
          ref="inputRef"
          v-model="query"
          type="text"
          :placeholder="mode === 'anime' ? 'Search anime...' : 'Search manga...'"
          class="w-full border-none bg-transparent py-2 text-sm font-medium text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:ring-0 focus:outline-none"
          autocomplete="off"
          @focus="isOpen = true"
        />

        <span
          v-if="!query.length"
          class="hidden shrink-0 rounded-md border border-[var(--border)] bg-[var(--apple-fill)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--muted-foreground)] md:inline-block"
        >
          Ctrl K
        </span>

        <button
          v-if="query.length > 0"
          type="button"
          aria-label="Clear search"
          class="rounded-full p-1.5 text-[var(--muted-foreground)] transition-colors hover:bg-[var(--apple-fill)] hover:text-[var(--foreground)]"
          @click="clearQuery"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>

        <div class="apple-segmented hidden sm:flex">
          <button
            type="button"
            class="apple-segment !px-2.5 !py-1 !text-[11px]"
            :class="{ 'is-active': mode === 'anime' }"
            @click="switchMode('anime')"
          >
            Anime
          </button>
          <button
            type="button"
            class="apple-segment !px-2.5 !py-1 !text-[11px]"
            :class="{ 'is-active': mode === 'manga' }"
            @click="switchMode('manga')"
          >
            Manga
          </button>
        </div>

        <button
          type="submit"
          class="apple-btn-primary shrink-0 px-4 py-1.5 text-xs"
        >
          Search
        </button>
      </div>

      <div
        v-if="isOpen && query.trim()"
        class="apple-popover absolute top-full right-0 left-0 z-50 mt-2.5 overflow-hidden rounded-[20px]"
      >
        <div v-if="loading" class="flex items-center justify-center py-6">
          <div class="h-6 w-6 animate-spin rounded-full border-2 border-[var(--border)] border-t-primary" />
        </div>

        <ul v-else class="flex max-h-[340px] flex-col overflow-y-auto p-1.5">
          <template v-if="results.length > 0">
            <li v-for="item in results" :key="`${mode}-${item.id}`">
              <NuxtLink
                :to="mode === 'anime' ? `/anime/${item.id}` : `/manga/${item.slug || item.id}`"
                class="flex items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors hover:bg-[var(--apple-fill)]"
                @click="isOpen = false"
              >
                <img
                  v-if="item.cover"
                  :src="item.cover"
                  :alt="item.title"
                  loading="lazy"
                  class="h-12 w-9 shrink-0 rounded-lg bg-[var(--apple-fill)] object-cover border border-[var(--border)]"
                />
                <div class="min-w-0 flex-1">
                  <p class="truncate text-sm font-semibold text-[var(--foreground)]">{{ item.title }}</p>
                  <p class="truncate text-xs text-[var(--muted-foreground)]">{{ item.meta }}</p>
                </div>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="shrink-0 text-[var(--muted-foreground)]">
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </NuxtLink>
            </li>
            <li class="mt-1 border-t border-[var(--border)] pt-1">
              <button
                type="button"
                class="flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold text-primary transition-colors hover:bg-[var(--accent)]"
                @click="submitSearch"
              >
                View all {{ mode }} results →
              </button>
            </li>
          </template>
          <li v-else class="px-4 py-6 text-center text-sm text-[var(--muted-foreground)]">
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
