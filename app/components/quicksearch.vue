<script setup>
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()

const props = defineProps({
  isOpen: { type: Boolean, default: false }
})

const emit = defineEmits(['close', 'open'])

const getDefaultTab = () => (route.path.startsWith('/manga') ? 'manga' : 'anime')

const searchQuery = ref('')
const activeTab = ref(getDefaultTab())
const results = ref([])
const totalResults = ref(0)
const isLoading = ref(false)
const debounceTimeout = ref(null)
const searchInput = ref(null)
const isMac = ref(false)

const config = useRuntimeConfig()
const MANGA_SEARCH_ENDPOINT = `${config.public.mangaVaultApiBase}/atsu/search`

const activeIndex = ref(-1)
const resultRefs = ref([])

onMounted(() => {
  isMac.value = typeof navigator !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.platform)
  window.addEventListener('keydown', handleGlobalKeyDown)
})

const displayedResults = computed(() => results.value.slice(0, 5))
const showViewAllRow = computed(() => displayedResults.value.length > 0)
const selectableCount = computed(() => displayedResults.value.length + (showViewAllRow.value ? 1 : 0))

const fetchSearchResults = async (query, category) => {
  if (!query.trim()) {
    results.value = []
    totalResults.value = 0
    return
  }

  isLoading.value = true
  try {
    if (category === 'manga') {
      const response = await fetch(`${MANGA_SEARCH_ENDPOINT}?keyword=${encodeURIComponent(query)}`)
      const data = await response.json()
      if (data && data.success) {
        results.value = (data.data?.items || []).map(item => ({
          id: item.id,
          title: item.title || 'Unknown Title',
          type: item.type || 'Manga',
          status: item.status || 'UNKNOWN',
          year: item.year || '',
          coverImage: item.cover || ''
        }))
        totalResults.value = data.data?.found ?? results.value.length
      } else {
        results.value = []
        totalResults.value = 0
      }
    } else {
      const response = await fetch(`/api/search?q=${encodeURIComponent(query)}&type=${category}`)
      const data = await response.json()
      if (data && data.success) {
        results.value = (data.media || []).map(item => ({
          id: item.id,
          title: item.title?.english || item.title?.romaji || 'Unknown Title',
          type: item.format || 'TV',
          status: item.status || 'UNKNOWN',
          year: item.seasonYear || '',
          coverImage: item.coverImage?.large || ''
        }))
        totalResults.value = data.pageInfo?.total || results.value.length
      } else {
        results.value = []
        totalResults.value = 0
      }
    }
  } catch (error) {
    console.error('Search extraction failure:', error)
    results.value = []
    totalResults.value = 0
  } finally {
    isLoading.value = false
  }
}

const handleViewAllRedirect = () => {
  if (!searchQuery.value.trim()) return
  const path = activeTab.value === 'manga' ? '/manga/search' : '/search'
  router.push({ path, query: { q: searchQuery.value } })
  handleClose()
}

const selectResult = (item) => {
  if (!item) return
  const path = activeTab.value === 'manga' ? `/manga/${item.id}` : `/anime/${item.id}`
  router.push(path)
  handleClose()
}

const moveActiveIndex = (delta) => {
  if (selectableCount.value === 0) return
  const next = activeIndex.value + delta
  if (next < 0) activeIndex.value = selectableCount.value - 1
  else if (next >= selectableCount.value) activeIndex.value = 0
  else activeIndex.value = next
  scrollActiveIntoView()
}

const scrollActiveIntoView = async () => {
  await nextTick()
  const el = resultRefs.value[activeIndex.value]
  el?.scrollIntoView?.({ block: 'nearest' })
}

const handleInputEnter = () => {
  if (activeIndex.value === -1) {
    handleViewAllRedirect()
    return
  }
  if (activeIndex.value < displayedResults.value.length) {
    selectResult(displayedResults.value[activeIndex.value])
  } else {
    handleViewAllRedirect()
  }
}

watch([searchQuery, activeTab], ([newQuery, newTab]) => {
  activeIndex.value = -1
  clearTimeout(debounceTimeout.value)
  debounceTimeout.value = setTimeout(() => {
    fetchSearchResults(newQuery, newTab)
  }, 250)
})

const focusSearchInput = async () => {
  await nextTick()
  if (searchInput.value) {
    searchInput.value.focus()
    const len = searchInput.value.value.length
    searchInput.value.setSelectionRange(len, len)
  }
}

const onTransitionAfterEnter = () => { focusSearchInput() }

watch(() => props.isOpen, (newVal) => {
  if (newVal) {
    activeTab.value = getDefaultTab()
    focusSearchInput()
  }
})

const handleClose = () => {
  searchQuery.value = ''
  results.value = []
  totalResults.value = 0
  activeIndex.value = -1
  emit('close')
}

const handleGlobalKeyDown = (e) => {
  const isMatch = isMac.value ? e.metaKey : e.ctrlKey
  if (isMatch && e.key.toLowerCase() === 's') {
    e.preventDefault()
    if (props.isOpen) focusSearchInput()
    else emit('open')
  }
  if (e.key === 'Escape' && props.isOpen) handleClose()
}

onUnmounted(() => {
  window.removeEventListener('keydown', handleGlobalKeyDown)
  clearTimeout(debounceTimeout.value)
})
</script>

<template>
  <div
    v-if="isOpen"
    class="fixed inset-0 z-[20000] flex min-h-full items-start justify-center bg-black/40 p-4 pt-16 text-center sm:items-center sm:pt-4 backdrop-blur-md"
    role="dialog"
    aria-modal="true"
    @click.self="handleClose"
  >
    <Transition
      appear
      enter-active-class="transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
      enter-from-class="opacity-0 -translate-y-4 scale-95"
      enter-to-class="opacity-100 translate-y-0 scale-100"
      leave-active-class="duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
      @after-enter="onTransitionAfterEnter"
    >
      <div class="w-full max-w-xl text-left">
        <!-- Apple Spotlight Top Strip -->
        <div class="apple-popover overflow-hidden rounded-[26px]">
          <div class="flex items-center justify-between gap-3 border-b border-[var(--border)] px-4 py-3">
            <div class="apple-segmented">
              <button
                @click="activeTab = 'anime'"
                type="button"
                class="apple-segment"
                :class="{ 'is-active': activeTab === 'anime' }"
              >
                Anime
              </button>
              <button
                @click="activeTab = 'manga'"
                type="button"
                class="apple-segment"
                :class="{ 'is-active': activeTab === 'manga' }"
              >
                Manga
              </button>
            </div>

            <div class="flex items-center gap-2">
              <div class="hidden items-center gap-1 text-[11px] font-semibold text-[var(--muted-foreground)] sm:flex">
                <span class="search-key c-qbvsd5">{{ isMac ? '⌘' : 'Ctrl' }}</span>
                <span>+</span>
                <span class="search-key c-qbvsd5">S</span>
              </div>
              <button
                @click="handleClose"
                class="flex size-8 items-center justify-center rounded-full bg-[var(--apple-fill)] text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]"
                aria-label="Close search"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"></path></svg>
              </button>
            </div>
          </div>

          <!-- Search Input Row -->
          <div class="flex items-center gap-3 px-4 py-3.5">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" class="shrink-0 text-primary"><path d="m21 21-4.34-4.34"></path><circle cx="11" cy="11" r="8"></circle></svg>
            <input
              v-model="searchQuery"
              class="w-full border-0 bg-transparent text-base font-medium text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] outline-none focus:ring-0 sm:text-lg"
              autocomplete="off"
              type="text"
              :placeholder="activeTab === 'anime' ? 'Search Anime...' : 'Search Manga...'"
              ref="searchInput"
              @keydown.enter="handleInputEnter"
              @keydown.down.prevent="moveActiveIndex(1)"
              @keydown.up.prevent="moveActiveIndex(-1)"
            />
          </div>

          <!-- Results Panel -->
          <div v-if="searchQuery.trim()" class="border-t border-[var(--border)]">
            <ul v-if="displayedResults.length > 0 && !isLoading" class="scrollbar-thin max-h-[52dvh] overflow-y-auto p-1.5 c-qbvsd5">
              <li
                v-for="(item, index) in displayedResults"
                :key="item.id"
                :ref="el => (resultRefs[index] = el)"
                class="search-row flex cursor-pointer items-center gap-3.5 px-3 py-2.5 transition-colors c-qbvsd5"
                :class="index === activeIndex ? 'bg-[var(--apple-fill)]' : ''"
                role="option"
                :aria-selected="index === activeIndex"
                tabindex="0"
                @click="selectResult(item)"
                @mouseenter="activeIndex = index"
                @keydown.enter="selectResult(item)"
              >
                <div v-if="item.coverImage" class="shrink-0">
                  <img class="h-14 w-10 rounded-lg bg-[var(--apple-fill)] object-cover border border-[var(--border)]" loading="lazy" :src="item.coverImage" :alt="item.title">
                </div>
                <div class="min-w-0 flex-1">
                  <h3 class="truncate text-sm font-semibold text-[var(--foreground)]">{{ item.title }}</h3>
                  <p class="truncate text-xs text-[var(--muted-foreground)]">
                    {{ item.type }} &middot; {{ item.status }} <span v-if="item.year">&middot; {{ item.year }}</span>
                  </p>
                </div>
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="shrink-0 text-[var(--muted-foreground)]"><path d="m9 18 6-6-6-6"></path></svg>
              </li>

              <li
                v-if="showViewAllRow"
                :ref="el => (resultRefs[displayedResults.length] = el)"
                class="mt-1 border-t border-[var(--border)] pt-1"
                @mouseenter="activeIndex = displayedResults.length"
              >
                <button
                  @click="handleViewAllRedirect"
                  type="button"
                  class="flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold text-primary transition-colors hover:bg-[var(--accent)]"
                >
                  <span>View All Results ({{ totalResults }})</span>
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"></path></svg>
                </button>
              </li>
            </ul>

            <div v-else-if="isLoading" class="flex flex-col items-center justify-center p-10 space-y-3">
              <div class="size-7 animate-spin rounded-full border-2 border-[var(--border)] border-t-primary" />
              <p class="text-xs font-medium text-[var(--muted-foreground)]">Searching catalog...</p>
            </div>

            <div v-else class="p-10 text-center text-sm text-[var(--muted-foreground)]">
              No results found matching "{{ searchQuery }}"
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>
