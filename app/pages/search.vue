<script setup>
import { ref, reactive, computed, watch, onMounted, onBeforeUnmount } from 'vue'

useHead({ title: 'Search Anime — Kuroto' })

const GENRES = [
  'Action', 'Adventure', 'Comedy', 'Drama', 'Ecchi', 'Fantasy', 'Horror',
  'Mahou Shoujo', 'Mecha', 'Music', 'Mystery', 'Psychological', 'Romance',
  'Sci-Fi', 'Slice of Life', 'Sports', 'Supernatural', 'Thriller',
]
const TAGS = [
  'Isekai', 'Time Travel', 'School', 'Military', 'Super Power', 'Vampire',
  'Tragedy', 'Revenge', 'Post-Apocalyptic', 'Female Protagonist',
  'Male Protagonist', 'Ensemble Cast', 'Video Games', 'Cyberpunk', 'Historical',
]
const SEASONS = [
  { label: 'Winter', value: 'WINTER' },
  { label: 'Spring', value: 'SPRING' },
  { label: 'Summer', value: 'SUMMER' },
  { label: 'Fall', value: 'FALL' },
]
const FORMATS = [
  { label: 'TV', value: 'TV' },
  { label: 'Movie', value: 'MOVIE' },
  { label: 'Special', value: 'SPECIAL' },
  { label: 'OVA', value: 'OVA' },
  { label: 'ONA', value: 'ONA' },
  { label: 'Music', value: 'MUSIC' },
]
const STATUSES = [
  { label: 'Finished', value: 'FINISHED' },
  { label: 'Releasing', value: 'RELEASING' },
  { label: 'Not Yet Released', value: 'NOT_YET_RELEASED' },
  { label: 'Cancelled', value: 'CANCELLED' },
]
const ORIGINS = [
  { label: 'Japan', value: 'JP' },
  { label: 'South Korea', value: 'KR' },
  { label: 'China', value: 'CN' },
  { label: 'Taiwan', value: 'TW' },
]
const SORTS = [
  { label: 'Popularity', value: 'POPULARITY_DESC' },
  { label: 'Score', value: 'SCORE_DESC' },
  { label: 'Year', value: 'START_DATE_DESC' },
]
const CURRENT_YEAR = new Date().getFullYear()
const YEARS = Array.from({ length: CURRENT_YEAR + 2 - 1960 }, (_, i) => CURRENT_YEAR + 1 - i)

const filters = reactive({
  search: '',
  genres: [],
  tags: [],
  year: null,
  status: '',
  format: '',
  season: '',
  origin: '',
  sort: 'POPULARITY_DESC',
})

const sortTouched = ref(false)
let debounceTimer = null

function resetFilters() {
  filters.search = ''
  filters.genres = []
  filters.tags = []
  filters.year = null
  filters.status = ''
  filters.format = ''
  filters.season = ''
  filters.origin = ''
  filters.sort = 'POPULARITY_DESC'
  sortTouched.value = false
  applyFiltersNow()
}

const openDropdown = ref(null)
const dropdownEls = {}
function bindDropdown(key) {
  return (el) => { if (el) dropdownEls[key] = el }
}
function toggleDropdown(key) {
  openDropdown.value = openDropdown.value === key ? null : key
  genreSearch.value = ''
  tagSearch.value = ''
  yearSearch.value = ''
}
function closeDropdowns() { openDropdown.value = null }
function handleOutsideClick(e) {
  if (!openDropdown.value) return
  const el = dropdownEls[openDropdown.value]
  if (el && !el.contains(e.target)) closeDropdowns()
}
onMounted(() => document.addEventListener('mousedown', handleOutsideClick))
onBeforeUnmount(() => document.removeEventListener('mousedown', handleOutsideClick))

function ringIf(key) { return openDropdown.value === key ? 'ring-2 ring-primary' : '' }
function selectedRing(hasValue) { return hasValue ? 'ring-1 ring-primary/50' : '' }

const sidebarOpen = reactive({ season: true, format: true, status: true, origin: true, sort: true })
function toggleSidebar(key) { sidebarOpen[key] = !sidebarOpen[key] }

function onSidebarEnter(el) {
  el.style.height = '0px'
  el.style.overflow = 'hidden'
  void el.offsetHeight
  el.style.transition = 'height 300ms ease'
  el.style.height = el.scrollHeight + 'px'
}
function onSidebarAfterEnter(el) {
  el.style.height = ''
  el.style.overflow = ''
  el.style.transition = ''
}
function onSidebarLeave(el) {
  el.style.height = el.scrollHeight + 'px'
  el.style.overflow = 'hidden'
  void el.offsetHeight
  el.style.transition = 'height 300ms ease'
  el.style.height = '0px'
}

const genreSearch = ref('')
const tagSearch = ref('')
const yearSearch = ref('')
const filteredGenres = computed(() => {
  const q = genreSearch.value.trim().toLowerCase()
  return q ? GENRES.filter(g => g.toLowerCase().includes(q)) : GENRES
})
const filteredTags = computed(() => {
  const q = tagSearch.value.trim().toLowerCase()
  return q ? TAGS.filter(t => t.toLowerCase().includes(q)) : TAGS
})
const filteredYears = computed(() => {
  const q = yearSearch.value.trim()
  return q ? YEARS.filter(y => String(y).includes(q)) : YEARS
})

function toggleGenre(g) {
  const i = filters.genres.indexOf(g)
  if (i === -1) filters.genres.push(g); else filters.genres.splice(i, 1)
}
function toggleTag(t) {
  const i = filters.tags.indexOf(t)
  if (i === -1) filters.tags.push(t); else filters.tags.splice(i, 1)
}
function selectYear(y) { filters.year = filters.year === y ? null : y; closeDropdowns() }
function selectStatus(s) { filters.status = filters.status === s ? '' : s; closeDropdowns() }
function selectFormat(f) { filters.format = filters.format === f ? '' : f; closeDropdowns() }
function selectSeason(s) { filters.season = filters.season === s ? '' : s; closeDropdowns() }
function selectOrigin(o) { filters.origin = filters.origin === o ? '' : o; closeDropdowns() }
function selectSort(s) { filters.sort = s; sortTouched.value = true; closeDropdowns() }

function clearGenres(e) { e.stopPropagation(); filters.genres = [] }
function clearYear(e) { e.stopPropagation(); filters.year = null }

const genreLabel = computed(() => filters.genres.length ? filters.genres.join(', ') : 'Any')
const tagLabel = computed(() => filters.tags.length ? filters.tags.join(', ') : 'Any')
const yearLabel = computed(() => filters.year ? String(filters.year) : 'Any')
const statusLabel = computed(() => STATUSES.find(s => s.value === filters.status)?.label || 'Any Status')
const formatLabel = computed(() => FORMATS.find(f => f.value === filters.format)?.label || 'Any Format')
const seasonLabel = computed(() => SEASONS.find(s => s.value === filters.season)?.label || 'Any Season')
const originLabel = computed(() => ORIGINS.find(o => o.value === filters.origin)?.label || 'Any Origin')
const sortLabel = computed(() => SORTS.find(s => s.value === filters.sort)?.label || 'Sort')

const chips = computed(() => {
  const list = []
  filters.genres.forEach(g => list.push({ key: `genre-${g}`, label: g, clear: () => toggleGenre(g) }))
  filters.tags.forEach(t => list.push({ key: `tag-${t}`, label: t, clear: () => toggleTag(t) }))
  if (filters.season) list.push({ key: 'season', label: seasonLabel.value, clear: () => (filters.season = '') })
  if (filters.format) list.push({ key: 'format', label: formatLabel.value, clear: () => (filters.format = '') })
  if (filters.status) list.push({ key: 'status', label: statusLabel.value, clear: () => (filters.status = '') })
  if (filters.origin) list.push({ key: 'origin', label: originLabel.value, clear: () => (filters.origin = '') })
  if (filters.year) list.push({ key: 'year', label: String(filters.year), clear: () => (filters.year = null) })
  if (sortTouched.value) {
    list.push({ key: 'sort', label: sortLabel.value, sort: true, clear: () => { filters.sort = 'POPULARITY_DESC'; sortTouched.value = false } })
  }
  return list
})
const hasActiveFilters = computed(() => chips.value.length > 0 || !!filters.search.trim())

const PAGE_SIZE = 36
const offset = ref(0)
const results = ref([])
const total = ref(0)
const loading = ref(false)
const loadingMore = ref(false)
const errorMsg = ref('')

const displayedTotal = ref(0)
let countAnimFrame = null
function animateTotalFromZero(target) {
  if (countAnimFrame) cancelAnimationFrame(countAnimFrame)
  displayedTotal.value = 0
  const duration = 900
  const startTime = performance.now()
  function step(now) {
    const t = Math.min((now - startTime) / duration, 1)
    const eased = 1 - Math.pow(1 - t, 5)
    displayedTotal.value = Math.round(target * eased)
    countAnimFrame = t < 1 ? requestAnimationFrame(step) : null
  }
  countAnimFrame = requestAnimationFrame(step)
}
onBeforeUnmount(() => { if (countAnimFrame) cancelAnimationFrame(countAnimFrame) })

function buildQuery() {
  const query = {}
  if (filters.search.trim()) query.q = filters.search.trim()
  if (filters.genres.length) query.genre = filters.genres.join(',')
  if (filters.tags.length) query.tag = filters.tags.join(',')
  if (filters.season) query.season = filters.season
  if (filters.format) query.format = filters.format
  if (filters.status) query.status = filters.status
  if (filters.origin) query.country = filters.origin
  if (filters.year) query.year = filters.year
  if (filters.sort) query.sort = filters.sort
  query.limit = PAGE_SIZE
  query.offset = offset.value
  return query
}

const route = useRoute()
const router = useRouter()
let restoringFromUrl = false

function loadFiltersFromUrl() {
  const q = route.query
  if (!Object.keys(q).length) return
  restoringFromUrl = true
  if (q.q) filters.search = String(q.q)
  if (q.genre) filters.genres = String(q.genre).split(',').filter(Boolean)
  if (q.tag) filters.tags = String(q.tag).split(',').filter(Boolean)
  if (q.season) filters.season = String(q.season).toUpperCase()
  if (q.format) filters.format = String(q.format).toUpperCase()
  if (q.status) filters.status = String(q.status).toUpperCase()
  if (q.country) filters.origin = String(q.country).toUpperCase()
  if (q.year) filters.year = parseInt(String(q.year), 10) || null
  if (q.sort) {
    filters.sort = String(q.sort).toUpperCase()
    sortTouched.value = true
  }
  restoringFromUrl = false
}

function syncUrl() {
  const query = {}
  if (filters.search.trim()) query.q = filters.search.trim()
  if (filters.genres.length) query.genre = filters.genres.join(',')
  if (filters.tags.length) query.tag = filters.tags.join(',')
  if (filters.season) query.season = filters.season
  if (filters.format) query.format = filters.format
  if (filters.status) query.status = filters.status
  if (filters.origin) query.country = filters.origin
  if (filters.year) query.year = filters.year
  if (sortTouched.value) query.sort = filters.sort
  router.replace({ query })
}

function humanizeFormat(f) {
  if (!f) return ''
  const found = FORMATS.find(x => x.value === f)
  if (found) return found.label
  return f.charAt(0) + f.slice(1).toLowerCase().replace(/_/g, ' ')
}

function mapAnime(item) {
  const scoreRaw = item.averageScore ?? null
  return {
    id: item.id,
    href: `/anime/${item.id}`,
    title: item.title?.english ?? item.title?.romaji ?? 'Untitled',
    cover: item.coverImage?.large ?? item.coverImage?.medium ?? '',
    score: scoreRaw != null ? (scoreRaw > 10 ? (scoreRaw / 10).toFixed(1) : Number(scoreRaw).toFixed(1)) : null,
    ageRating: item.ageRating ?? null,
    format: humanizeFormat(item.format),
    duration: item.duration ? `${item.duration}m` : '',
    subEpisodes: item.episodes?.sub ?? 0,
    dubEpisodes: item.episodes?.dub ?? 0,
    totalEpisodes: item.episodes?.total ?? (typeof item.episodes === 'number' ? item.episodes : 0),
    status: item.status ?? '',
    watchlistStatus: item.watchlistStatus ?? null,
  }
}

let requestToken = 0
async function fetchResults({ append = false, animateCounter = true } = {}) {
  const token = ++requestToken
  if (append) loadingMore.value = true; else loading.value = true
  errorMsg.value = ''
  try {
    const data = await $fetch('/api/search', { query: buildQuery() })
    if (token !== requestToken) return
    const list = data?.media ?? []
    const totalCount = data?.pageInfo?.total ?? list.length
    results.value = append ? [...results.value, ...list.map(mapAnime)] : list.map(mapAnime)
    total.value = totalCount
    if (!animateCounter || append) {
      displayedTotal.value = totalCount
    } else {
      animateTotalFromZero(totalCount)
    }
  } catch (err) {
    if (token !== requestToken) return
    console.error('[search] failed to fetch results', err)
    errorMsg.value = 'Something went wrong loading results. Please try again.'
  } finally {
    if (token === requestToken) { loading.value = false; loadingMore.value = false }
  }
}

function applyFiltersNow() {
  clearTimeout(debounceTimer)
  offset.value = 0
  syncUrl()
  fetchResults()
}

const currentPage = computed(() => Math.floor(offset.value / PAGE_SIZE) + 1)
const totalPages = computed(() => Math.max(1, Math.ceil(total.value / PAGE_SIZE)))

function range(start, end) {
  if (end < start) return []
  return Array.from({ length: end - start + 1 }, (_, i) => start + i)
}

const pageItems = computed(() => {
  const count = totalPages.value
  const page = currentPage.value
  const boundaryCount = 1
  const siblingCount = 1

  if (count <= boundaryCount * 2 + siblingCount * 2 + 3) {
    return range(1, count).map(value => ({ type: 'page', value }))
  }

  const startPages = range(1, boundaryCount)
  const endPages = range(count - boundaryCount + 1, count)
  const floorLow = boundaryCount + 2
  const capHigh = endPages[0] - 2

  const siblingsStart = Math.max(Math.min(page - siblingCount, capHigh), floorLow)
  const siblingsEnd = Math.min(Math.max(page + siblingCount, floorLow), capHigh)

  const items = startPages.map(value => ({ type: 'page', value }))
  if (siblingsStart > boundaryCount + 2) items.push({ type: 'ellipsis', key: 'start' })
  else if (boundaryCount + 1 < siblingsStart) items.push({ type: 'page', value: boundaryCount + 1 })
  items.push(...range(siblingsStart, siblingsEnd).map(value => ({ type: 'page', value })))
  if (siblingsEnd < count - boundaryCount - 1) items.push({ type: 'ellipsis', key: 'end' })
  else if (siblingsEnd < count - boundaryCount) items.push({ type: 'page', value: count - boundaryCount })
  items.push(...endPages.map(value => ({ type: 'page', value })))
  return items
})

function goToPage(page) {
  if (page < 1 || page > totalPages.value || page === currentPage.value) return
  offset.value = (page - 1) * PAGE_SIZE
  fetchResults({ animateCounter: false })
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
function goToPrevPage() { goToPage(currentPage.value - 1) }
function goToNextPage() { goToPage(currentPage.value + 1) }

watch(
  () => JSON.stringify(filters),
  () => {
    if (restoringFromUrl) return
    offset.value = 0
    clearTimeout(debounceTimer)
    debounceTimer = setTimeout(() => {
      syncUrl()
      fetchResults()
    }, 350)
  }
)

loadFiltersFromUrl()
onMounted(() => fetchResults())

const flippedId = ref(null)
function toggleFlip(id) { flippedId.value = flippedId.value === id ? null : id }

const mobileExpanded = ref(false)
function toggleMobileExpanded() { mobileExpanded.value = !mobileExpanded.value }
</script>

<template>
  <main class="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
    <div style="padding-top:76px" class="min-h-screen mx-auto max-w-[1640px]">

      <!-- ===================== MOBILE FILTER BAR ===================== -->
      <div class="mx-4 mt-2 lg:hidden">
        <div class="apple-sheet rounded-[24px] p-4">
          <div class="grid grid-cols-2 gap-x-3 gap-y-3.5">

            <!-- Search -->
            <div class="relative col-span-2 w-full">
              <div class="mb-1 pl-1 text-xs font-semibold text-[var(--muted-foreground)]">Search Anime</div>
              <form class="relative w-full" @submit.prevent="applyFiltersNow">
                <div class="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-3">
                  <svg aria-hidden="true" class="h-4 w-4 text-[var(--muted-foreground)]" fill="none" viewBox="0 0 20 20">
                    <path d="m19 19-4-4m0-7A7 7 0 1 1 1 8a7 7 0 0 1 14 0Z" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"></path>
                  </svg>
                </div>
                <input v-model="filters.search" autocomplete="off" class="apple-input block w-full rounded-xl px-4 py-2.5 ps-9 text-sm" placeholder="Type to search..." type="search"/>
              </form>
            </div>

            <!-- Genres -->
            <div class="relative w-full" :ref="bindDropdown('genres-m')">
              <div class="mb-1 pl-1 text-xs font-semibold text-[var(--muted-foreground)]">Genres</div>
              <button type="button" @click="toggleDropdown('genres-m')" :class="['flex w-full items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--apple-fill)] px-3 py-2.5 text-sm font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--apple-fill-hover)]', filters.genres.length ? '!border-primary/40 !bg-primary/10 text-primary' : '', ringIf('genres-m')]">
                <span class="line-clamp-1">{{ genreLabel }}</span>
                <div class="flex items-center gap-1.5 opacity-60">
                  <button v-if="filters.genres.length" aria-label="Clear" class="p-0.5 hover:opacity-100" type="button" @click="clearGenres">
                    <svg aria-hidden="true" class="size-3.5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg>
                  </button>
                  <svg class="size-3.5 transition-transform duration-300" :class="{ 'rotate-180': openDropdown === 'genres-m' }" viewBox="0 0 1024 1024"><path d="M104.704 338.752a64 64 0 0 1 90.496 0l316.8 316.8l316.8-316.8a64 64 0 0 1 90.496 90.496L557.248 791.296a64 64 0 0 1-90.496 0L104.704 429.248a64 64 0 0 1 0-90.496" fill="currentColor"></path></svg>
                </div>
              </button>
              <div v-if="openDropdown === 'genres-m'" class="apple-popover absolute z-30 mt-2 w-full rounded-2xl p-2.5">
                <input v-model="genreSearch" type="text" placeholder="Search genres..." class="apple-input mb-2 w-full rounded-xl px-2.5 py-1.5 text-sm"/>
                <div class="max-h-56 overflow-auto">
                  <label v-for="g in filteredGenres" :key="g" class="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-[var(--foreground)] hover:bg-[var(--apple-fill)]">
                    <input type="checkbox" class="h-3.5 w-3.5 rounded accent-primary" :checked="filters.genres.includes(g)" @change="toggleGenre(g)"/>
                    {{ g }}
                  </label>
                  <p v-if="!filteredGenres.length" class="px-2 py-1.5 text-sm text-[var(--muted-foreground)]">No matches</p>
                </div>
              </div>
            </div>

            <!-- Tags -->
            <div class="relative w-full" :ref="bindDropdown('tags-m')">
              <div class="mb-1 pl-1 text-xs font-semibold text-[var(--muted-foreground)]">Tags</div>
              <button type="button" @click="toggleDropdown('tags-m')" :class="['flex w-full items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--apple-fill)] px-3 py-2.5 text-sm font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--apple-fill-hover)]', filters.tags.length ? '!border-primary/40 !bg-primary/10 text-primary' : '', ringIf('tags-m')]">
                <span class="line-clamp-1">{{ tagLabel }}</span>
                <svg class="size-3.5 opacity-60 transition-transform duration-300" :class="{ 'rotate-180': openDropdown === 'tags-m' }" viewBox="0 0 1024 1024"><path d="M104.704 338.752a64 64 0 0 1 90.496 0l316.8 316.8l316.8-316.8a64 64 0 0 1 90.496 90.496L557.248 791.296a64 64 0 0 1-90.496 0L104.704 429.248a64 64 0 0 1 0-90.496" fill="currentColor"></path></svg>
              </button>
              <div v-if="openDropdown === 'tags-m'" class="apple-popover absolute z-30 mt-2 w-full rounded-2xl p-2.5">
                <input v-model="tagSearch" type="text" placeholder="Search tags..." class="apple-input mb-2 w-full rounded-xl px-2.5 py-1.5 text-sm"/>
                <div class="max-h-56 overflow-auto">
                  <label v-for="t in filteredTags" :key="t" class="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-[var(--foreground)] hover:bg-[var(--apple-fill)]">
                    <input type="checkbox" class="h-3.5 w-3.5 rounded accent-primary" :checked="filters.tags.includes(t)" @change="toggleTag(t)"/>
                    {{ t }}
                  </label>
                  <p v-if="!filteredTags.length" class="px-2 py-1.5 text-sm text-[var(--muted-foreground)]">No matches</p>
                </div>
              </div>
            </div>

            <!-- Year -->
            <div class="relative w-full" :ref="bindDropdown('year-m')">
              <div class="mb-1 pl-1 text-xs font-semibold text-[var(--muted-foreground)]">Year</div>
              <button type="button" @click="toggleDropdown('year-m')" :class="['flex w-full items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--apple-fill)] px-3 py-2.5 text-sm font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--apple-fill-hover)]', filters.year ? '!border-primary/40 !bg-primary/10 text-primary' : '', ringIf('year-m')]">
                <span class="line-clamp-1">{{ yearLabel }}</span>
                <div class="flex items-center gap-1.5 opacity-60">
                  <button v-if="filters.year" aria-label="Clear" class="p-0.5 hover:opacity-100" type="button" @click="clearYear">
                    <svg aria-hidden="true" class="size-3.5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg>
                  </button>
                  <svg class="size-3.5 transition-transform duration-300" :class="{ 'rotate-180': openDropdown === 'year-m' }" viewBox="0 0 1024 1024"><path d="M104.704 338.752a64 64 0 0 1 90.496 0l316.8 316.8l316.8-316.8a64 64 0 0 1 90.496 90.496L557.248 791.296a64 64 0 0 1-90.496 0L104.704 429.248a64 64 0 0 1 0-90.496" fill="currentColor"></path></svg>
                </div>
              </button>
              <div v-if="openDropdown === 'year-m'" class="apple-popover absolute z-30 mt-2 w-full rounded-2xl p-2.5">
                <input v-model="yearSearch" type="text" inputmode="numeric" placeholder="Search year..." class="apple-input mb-2 w-full rounded-xl px-2.5 py-1.5 text-sm"/>
                <div class="grid max-h-56 grid-cols-2 gap-1 overflow-auto">
                  <button v-for="y in filteredYears" :key="y" type="button" class="rounded-lg px-2 py-1.5 text-left text-sm hover:bg-[var(--apple-fill)]" :class="filters.year === y ? 'text-primary font-semibold' : 'text-[var(--foreground)]'" @click="selectYear(y)">{{ y }}</button>
                </div>
                <p v-if="!filteredYears.length" class="px-2 py-1.5 text-sm text-[var(--muted-foreground)]">No matches</p>
              </div>
            </div>

            <!-- Status -->
            <div class="relative w-full" :ref="bindDropdown('status-m')">
              <div class="mb-1 pl-1 text-xs font-semibold text-[var(--muted-foreground)]">Status</div>
              <button type="button" @click="toggleDropdown('status-m')" :class="['flex w-full items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--apple-fill)] px-3 py-2.5 text-sm font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--apple-fill-hover)]', filters.status ? '!border-primary/40 !bg-primary/10 text-primary' : '', ringIf('status-m')]">
                <span class="line-clamp-1">{{ statusLabel }}</span>
                <svg class="size-3.5 opacity-60 transition-transform duration-300" :class="{ 'rotate-180': openDropdown === 'status-m' }" viewBox="0 0 1024 1024"><path d="M104.704 338.752a64 64 0 0 1 90.496 0l316.8 316.8l316.8-316.8a64 64 0 0 1 90.496 90.496L557.248 791.296a64 64 0 0 1-90.496 0L104.704 429.248a64 64 0 0 1 0-90.496" fill="currentColor"></path></svg>
              </button>
              <div v-if="openDropdown === 'status-m'" class="apple-popover absolute z-30 mt-2 w-full rounded-2xl p-2">
                <button type="button" class="block w-full rounded-lg px-2 py-1.5 text-left text-sm hover:bg-[var(--apple-fill)]" :class="!filters.status ? 'text-primary font-semibold' : 'text-[var(--foreground)]'" @click="selectStatus('')">Any Status</button>
                <button v-for="s in STATUSES" :key="s.value" type="button" class="block w-full rounded-lg px-2 py-1.5 text-left text-sm hover:bg-[var(--apple-fill)]" :class="filters.status === s.value ? 'text-primary font-semibold' : 'text-[var(--foreground)]'" @click="selectStatus(s.value)">{{ s.label }}</button>
              </div>
            </div>

            <!-- Format -->
            <div class="relative w-full" :ref="bindDropdown('format-m')">
              <div class="mb-1 pl-1 text-xs font-semibold text-[var(--muted-foreground)]">Format</div>
              <button type="button" @click="toggleDropdown('format-m')" :class="['flex w-full items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--apple-fill)] px-3 py-2.5 text-sm font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--apple-fill-hover)]', filters.format ? '!border-primary/40 !bg-primary/10 text-primary' : '', ringIf('format-m')]">
                <span class="line-clamp-1">{{ formatLabel }}</span>
                <svg class="size-3.5 opacity-60 transition-transform duration-300" :class="{ 'rotate-180': openDropdown === 'format-m' }" viewBox="0 0 1024 1024"><path d="M104.704 338.752a64 64 0 0 1 90.496 0l316.8 316.8l316.8-316.8a64 64 0 0 1 90.496 90.496L557.248 791.296a64 64 0 0 1-90.496 0L104.704 429.248a64 64 0 0 1 0-90.496" fill="currentColor"></path></svg>
              </button>
              <div v-if="openDropdown === 'format-m'" class="apple-popover absolute z-30 mt-2 w-full rounded-2xl p-2">
                <button type="button" class="block w-full rounded-lg px-2 py-1.5 text-left text-sm hover:bg-[var(--apple-fill)]" :class="!filters.format ? 'text-primary font-semibold' : 'text-[var(--foreground)]'" @click="selectFormat('')">Any Format</button>
                <button v-for="f in FORMATS" :key="f.value" type="button" class="block w-full rounded-lg px-2 py-1.5 text-left text-sm hover:bg-[var(--apple-fill)]" :class="filters.format === f.value ? 'text-primary font-semibold' : 'text-[var(--foreground)]'" @click="selectFormat(f.value)">{{ f.label }}</button>
              </div>
            </div>

            <!-- Apply / Reset / Expand -->
            <div class="flex h-full w-full flex-col justify-end">
              <div class="grid grid-cols-3 px-1 pb-1 text-center text-[10px] font-semibold uppercase text-[var(--muted-foreground)]">
                <span>Apply</span><span>Reset</span><span>More</span>
              </div>
              <div class="apple-inset flex h-[42px] w-full items-center divide-x divide-[var(--border)] overflow-hidden rounded-xl">
                <button aria-label="Apply" class="flex h-full flex-1 items-center justify-center text-[var(--foreground)] transition-colors hover:bg-[var(--apple-fill)]" @click="applyFiltersNow">
                  <svg aria-hidden="true" class="size-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z"></path></svg>
                </button>
                <button aria-label="Reset" class="flex h-full flex-1 items-center justify-center text-[var(--foreground)] transition-colors hover:bg-[var(--apple-fill)]" @click="resetFilters">
                  <svg aria-hidden="true" class="size-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path></svg>
                </button>
                <button aria-label="Expand" class="flex h-full flex-1 items-center justify-center text-[var(--foreground)] transition-colors hover:bg-[var(--apple-fill)]" @click="toggleMobileExpanded">
                  <svg aria-hidden="true" class="size-4 transition-transform duration-300" :class="{ 'rotate-180': mobileExpanded }" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"></path></svg>
                </button>
              </div>
            </div>
          </div>

          <!-- Mobile expanded -->
          <div v-if="mobileExpanded" class="mt-3.5 grid grid-cols-2 gap-x-3 gap-y-3.5 border-t border-[var(--border)] pt-3.5">
            <div class="relative w-full" :ref="bindDropdown('season-m')">
              <div class="mb-1 pl-1 text-xs font-semibold text-[var(--muted-foreground)]">Season</div>
              <button type="button" @click="toggleDropdown('season-m')" :class="['flex w-full items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--apple-fill)] px-3 py-2.5 text-sm font-medium text-[var(--foreground)] transition-colors', filters.season ? '!border-primary/40 !bg-primary/10 text-primary' : '', ringIf('season-m')]">
                <span class="line-clamp-1">{{ seasonLabel }}</span>
                <svg class="size-3.5 opacity-60 transition-transform duration-300" :class="{ 'rotate-180': openDropdown === 'season-m' }" viewBox="0 0 1024 1024"><path d="M104.704 338.752a64 64 0 0 1 90.496 0l316.8 316.8l316.8-316.8a64 64 0 0 1 90.496 90.496L557.248 791.296a64 64 0 0 1-90.496 0L104.704 429.248a64 64 0 0 1 0-90.496" fill="currentColor"></path></svg>
              </button>
              <div v-if="openDropdown === 'season-m'" class="apple-popover absolute z-30 mt-2 w-full rounded-2xl p-2">
                <button type="button" class="block w-full rounded-lg px-2 py-1.5 text-left text-sm hover:bg-[var(--apple-fill)]" :class="!filters.season ? 'text-primary font-semibold' : 'text-[var(--foreground)]'" @click="selectSeason('')">Any Season</button>
                <button v-for="s in SEASONS" :key="s.value" type="button" class="block w-full rounded-lg px-2 py-1.5 text-left text-sm hover:bg-[var(--apple-fill)]" :class="filters.season === s.value ? 'text-primary font-semibold' : 'text-[var(--foreground)]'" @click="selectSeason(s.value)">{{ s.label }}</button>
              </div>
            </div>

            <div class="relative w-full" :ref="bindDropdown('origin-m')">
              <div class="mb-1 pl-1 text-xs font-semibold text-[var(--muted-foreground)]">Origin</div>
              <button type="button" @click="toggleDropdown('origin-m')" :class="['flex w-full items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--apple-fill)] px-3 py-2.5 text-sm font-medium text-[var(--foreground)] transition-colors', filters.origin ? '!border-primary/40 !bg-primary/10 text-primary' : '', ringIf('origin-m')]">
                <span class="line-clamp-1">{{ originLabel }}</span>
                <svg class="size-3.5 opacity-60 transition-transform duration-300" :class="{ 'rotate-180': openDropdown === 'origin-m' }" viewBox="0 0 1024 1024"><path d="M104.704 338.752a64 64 0 0 1 90.496 0l316.8 316.8l316.8-316.8a64 64 0 0 1 90.496 90.496L557.248 791.296a64 64 0 0 1-90.496 0L104.704 429.248a64 64 0 0 1 0-90.496" fill="currentColor"></path></svg>
              </button>
              <div v-if="openDropdown === 'origin-m'" class="apple-popover absolute z-30 mt-2 w-full rounded-2xl p-2">
                <button type="button" class="block w-full rounded-lg px-2 py-1.5 text-left text-sm hover:bg-[var(--apple-fill)]" :class="!filters.origin ? 'text-primary font-semibold' : 'text-[var(--foreground)]'" @click="selectOrigin('')">Any Origin</button>
                <button v-for="o in ORIGINS" :key="o.value" type="button" class="block w-full rounded-lg px-2 py-1.5 text-left text-sm hover:bg-[var(--apple-fill)]" :class="filters.origin === o.value ? 'text-primary font-semibold' : 'text-[var(--foreground)]'" @click="selectOrigin(o.value)">{{ o.label }}</button>
              </div>
            </div>

            <div class="relative col-span-2 w-full" :ref="bindDropdown('sort-m')">
              <div class="mb-1 pl-1 text-xs font-semibold text-[var(--muted-foreground)]">Sort by</div>
              <button type="button" @click="toggleDropdown('sort-m')" :class="['flex w-full items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--apple-fill)] px-3 py-2.5 text-sm font-medium text-[var(--foreground)] transition-colors', ringIf('sort-m')]">
                <span class="line-clamp-1">{{ sortLabel }}</span>
                <svg class="size-3.5 opacity-60 transition-transform duration-300" :class="{ 'rotate-180': openDropdown === 'sort-m' }" viewBox="0 0 1024 1024"><path d="M104.704 338.752a64 64 0 0 1 90.496 0l316.8 316.8l316.8-316.8a64 64 0 0 1 90.496 90.496L557.248 791.296a64 64 0 0 1-90.496 0L104.704 429.248a64 64 0 0 1 0-90.496" fill="currentColor"></path></svg>
              </button>
              <div v-if="openDropdown === 'sort-m'" class="apple-popover absolute z-30 mt-2 w-full rounded-2xl p-2">
                <button v-for="s in SORTS" :key="s.value" type="button" class="block w-full rounded-lg px-2 py-1.5 text-left text-sm hover:bg-[var(--apple-fill)]" :class="filters.sort === s.value ? 'text-primary font-semibold' : 'text-[var(--foreground)]'" @click="selectSort(s.value)">{{ s.label }}</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ===================== DESKTOP FILTER BAR ===================== -->
      <div class="hidden px-6 pt-2 lg:block">
        <div class="apple-sheet flex flex-row items-end gap-5 rounded-[24px] p-5">
          <div>
            <h3 class="mb-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Search</h3>
            <form class="relative rounded-xl" @submit.prevent="applyFiltersNow">
              <div class="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-3">
                <svg aria-hidden="true" class="h-4 w-4 text-[var(--muted-foreground)]" fill="none" viewBox="0 0 20 20"><path d="m19 19-4-4m0-7A7 7 0 1 1 1 8a7 7 0 0 1 14 0Z" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"></path></svg>
              </div>
              <input v-model="filters.search" autocomplete="off" class="apple-input block w-[240px] rounded-xl px-4 py-2.5 ps-10 text-sm" placeholder="Search titles..." type="search"/>
            </form>
          </div>

          <div class="relative" :ref="bindDropdown('genres-d')">
            <div class="mb-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Genres</div>
            <button type="button" @click="toggleDropdown('genres-d')" :class="['flex w-[200px] items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--apple-fill)] py-2.5 pr-3 pl-3.5 text-sm font-medium text-[var(--foreground)] transition-all hover:bg-[var(--apple-fill-hover)]', filters.genres.length ? '!border-primary/40 !bg-primary/10 text-primary' : '', ringIf('genres-d')]">
              <span class="mr-1 line-clamp-1">{{ genreLabel }}</span>
              <svg class="size-3.5 opacity-60 transition-transform duration-300" :class="{ 'rotate-180': openDropdown === 'genres-d' }" viewBox="0 0 1024 1024"><path d="M104.704 338.752a64 64 0 0 1 90.496 0l316.8 316.8l316.8-316.8a64 64 0 0 1 90.496 90.496L557.248 791.296a64 64 0 0 1-90.496 0L104.704 429.248a64 64 0 0 1 0-90.496" fill="currentColor"></path></svg>
            </button>
            <div v-if="openDropdown === 'genres-d'" class="apple-popover absolute z-30 mt-2 w-full rounded-2xl p-2.5">
              <input v-model="genreSearch" type="text" placeholder="Search genres..." class="apple-input mb-2 w-full rounded-xl px-2.5 py-1.5 text-sm"/>
              <div class="max-h-60 overflow-auto">
                <label v-for="g in filteredGenres" :key="g" class="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-[var(--foreground)] hover:bg-[var(--apple-fill)]">
                  <input type="checkbox" class="h-3.5 w-3.5 rounded accent-primary" :checked="filters.genres.includes(g)" @change="toggleGenre(g)"/>
                  {{ g }}
                </label>
                <p v-if="!filteredGenres.length" class="px-2 py-1.5 text-sm text-[var(--muted-foreground)]">No matches</p>
              </div>
            </div>
          </div>

          <div class="relative" :ref="bindDropdown('year-d')">
            <div class="mb-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Year</div>
            <button type="button" @click="toggleDropdown('year-d')" :class="['flex w-[160px] items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--apple-fill)] py-2.5 pr-3 pl-3.5 text-sm font-medium text-[var(--foreground)] transition-all hover:bg-[var(--apple-fill-hover)]', filters.year ? '!border-primary/40 !bg-primary/10 text-primary' : '', ringIf('year-d')]">
              <span class="mr-1 line-clamp-1">{{ yearLabel }}</span>
              <svg class="size-3.5 opacity-60 transition-transform duration-300" :class="{ 'rotate-180': openDropdown === 'year-d' }" viewBox="0 0 1024 1024"><path d="M104.704 338.752a64 64 0 0 1 90.496 0l316.8 316.8l316.8-316.8a64 64 0 0 1 90.496 90.496L557.248 791.296a64 64 0 0 1-90.496 0L104.704 429.248a64 64 0 0 1 0-90.496" fill="currentColor"></path></svg>
            </button>
            <div v-if="openDropdown === 'year-d'" class="apple-popover absolute z-30 mt-2 w-[210px] rounded-2xl p-2.5">
              <input v-model="yearSearch" type="text" inputmode="numeric" placeholder="Search year..." class="apple-input mb-2 w-full rounded-xl px-2.5 py-1.5 text-sm"/>
              <div class="grid max-h-60 grid-cols-2 gap-1 overflow-auto">
                <button v-for="y in filteredYears" :key="y" type="button" class="rounded-lg px-2 py-1.5 text-left text-sm hover:bg-[var(--apple-fill)]" :class="filters.year === y ? 'text-primary font-semibold' : 'text-[var(--foreground)]'" @click="selectYear(y)">{{ y }}</button>
              </div>
              <p v-if="!filteredYears.length" class="px-2 py-1.5 text-sm text-[var(--muted-foreground)]">No matches</p>
            </div>
          </div>

          <div class="relative" :ref="bindDropdown('tags-d')">
            <div class="mb-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Tags</div>
            <button type="button" @click="toggleDropdown('tags-d')" :class="['flex w-[200px] items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--apple-fill)] py-2.5 pr-3 pl-3.5 text-sm font-medium text-[var(--foreground)] transition-all hover:bg-[var(--apple-fill-hover)]', filters.tags.length ? '!border-primary/40 !bg-primary/10 text-primary' : '', ringIf('tags-d')]">
              <span class="mr-1 line-clamp-1">{{ tagLabel }}</span>
              <svg class="size-3.5 opacity-60 transition-transform duration-300" :class="{ 'rotate-180': openDropdown === 'tags-d' }" viewBox="0 0 1024 1024"><path d="M104.704 338.752a64 64 0 0 1 90.496 0l316.8 316.8l316.8-316.8a64 64 0 0 1 90.496 90.496L557.248 791.296a64 64 0 0 1-90.496 0L104.704 429.248a64 64 0 0 1 0-90.496" fill="currentColor"></path></svg>
            </button>
            <div v-if="openDropdown === 'tags-d'" class="apple-popover absolute z-30 mt-2 w-full rounded-2xl p-2.5">
              <input v-model="tagSearch" type="text" placeholder="Search tags..." class="apple-input mb-2 w-full rounded-xl px-2.5 py-1.5 text-sm"/>
              <div class="max-h-60 overflow-auto">
                <label v-for="t in filteredTags" :key="t" class="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-[var(--foreground)] hover:bg-[var(--apple-fill)]">
                  <input type="checkbox" class="h-3.5 w-3.5 rounded accent-primary" :checked="filters.tags.includes(t)" @change="toggleTag(t)"/>
                  {{ t }}
                </label>
                <p v-if="!filteredTags.length" class="px-2 py-1.5 text-sm text-[var(--muted-foreground)]">No matches</p>
              </div>
            </div>
          </div>

          <button v-if="hasActiveFilters" aria-label="Reset filters" class="apple-pill h-10 px-4 text-xs font-semibold text-primary hover:bg-primary/10" @click="resetFilters">
            Reset All
          </button>
        </div>
      </div>

      <!-- ===================== SIDEBAR + RESULTS ===================== -->
      <div class="mt-6 flex h-full w-full flex-row gap-6 px-4 sm:px-6">
        <!-- SIDEBAR -->
        <div class="hidden min-w-[230px] max-w-[240px] flex-col gap-3 lg:flex">
          <div class="apple-sheet rounded-2xl px-4 py-3" :class="{ '!border-primary/40': filters.season }">
            <button type="button" :aria-expanded="sidebarOpen.season" class="flex w-full items-center justify-between text-sm font-bold text-[var(--foreground)] focus:outline-none" @click="toggleSidebar('season')">
              Season
              <svg class="size-4 text-[var(--muted-foreground)] transition-transform duration-300" :class="sidebarOpen.season ? '-rotate-90' : 'rotate-0'" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M15.5 19l-7-7 7-7"></path></svg>
            </button>
            <Transition @enter="onSidebarEnter" @after-enter="onSidebarAfterEnter" @leave="onSidebarLeave">
              <div v-if="sidebarOpen.season" class="overflow-hidden">
                <ul class="space-y-2 pt-3">
                  <li v-for="s in SEASONS" :key="s.value">
                    <label class="group flex cursor-pointer items-center space-x-2.5">
                      <input class="h-4 w-4 cursor-pointer accent-primary" type="radio" name="radio-season" :checked="filters.season === s.value" @change="selectSeason(s.value)"/>
                      <span class="text-sm font-medium text-[var(--muted-foreground)] group-hover:text-[var(--foreground)]">{{ s.label }}</span>
                    </label>
                  </li>
                </ul>
              </div>
            </Transition>
          </div>

          <div class="apple-sheet rounded-2xl px-4 py-3" :class="{ '!border-primary/40': filters.format }">
            <button type="button" :aria-expanded="sidebarOpen.format" class="flex w-full items-center justify-between text-sm font-bold text-[var(--foreground)] focus:outline-none" @click="toggleSidebar('format')">
              Format
              <svg class="size-4 text-[var(--muted-foreground)] transition-transform duration-300" :class="sidebarOpen.format ? '-rotate-90' : 'rotate-0'" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M15.5 19l-7-7 7-7"></path></svg>
            </button>
            <Transition @enter="onSidebarEnter" @after-enter="onSidebarAfterEnter" @leave="onSidebarLeave">
              <div v-if="sidebarOpen.format" class="overflow-hidden">
                <ul class="space-y-2 pt-3">
                  <li v-for="f in FORMATS" :key="f.value">
                    <label class="group flex cursor-pointer items-center space-x-2.5">
                      <input class="h-4 w-4 cursor-pointer accent-primary" type="radio" name="radio-format" :checked="filters.format === f.value" @change="selectFormat(f.value)"/>
                      <span class="text-sm font-medium text-[var(--muted-foreground)] group-hover:text-[var(--foreground)]">{{ f.label }}</span>
                    </label>
                  </li>
                </ul>
              </div>
            </Transition>
          </div>

          <div class="apple-sheet rounded-2xl px-4 py-3" :class="{ '!border-primary/40': filters.status }">
            <button type="button" :aria-expanded="sidebarOpen.status" class="flex w-full items-center justify-between text-sm font-bold text-[var(--foreground)] focus:outline-none" @click="toggleSidebar('status')">
              Status
              <svg class="size-4 text-[var(--muted-foreground)] transition-transform duration-300" :class="sidebarOpen.status ? '-rotate-90' : 'rotate-0'" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M15.5 19l-7-7 7-7"></path></svg>
            </button>
            <Transition @enter="onSidebarEnter" @after-enter="onSidebarAfterEnter" @leave="onSidebarLeave">
              <div v-if="sidebarOpen.status" class="overflow-hidden">
                <ul class="space-y-2 pt-3">
                  <li v-for="s in STATUSES" :key="s.value">
                    <label class="group flex cursor-pointer items-center space-x-2.5">
                      <input class="h-4 w-4 cursor-pointer accent-primary" type="radio" name="radio-status" :checked="filters.status === s.value" @change="selectStatus(s.value)"/>
                      <span class="text-sm font-medium text-[var(--muted-foreground)] group-hover:text-[var(--foreground)]">{{ s.label }}</span>
                    </label>
                  </li>
                </ul>
              </div>
            </Transition>
          </div>

          <div class="apple-sheet rounded-2xl px-4 py-3" :class="{ '!border-primary/40': filters.origin }">
            <button type="button" :aria-expanded="sidebarOpen.origin" class="flex w-full items-center justify-between text-sm font-bold text-[var(--foreground)] focus:outline-none" @click="toggleSidebar('origin')">
              Origin
              <svg class="size-4 text-[var(--muted-foreground)] transition-transform duration-300" :class="sidebarOpen.origin ? '-rotate-90' : 'rotate-0'" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M15.5 19l-7-7 7-7"></path></svg>
            </button>
            <Transition @enter="onSidebarEnter" @after-enter="onSidebarAfterEnter" @leave="onSidebarLeave">
              <div v-if="sidebarOpen.origin" class="overflow-hidden">
                <ul class="space-y-2 pt-3">
                  <li v-for="o in ORIGINS" :key="o.value">
                    <label class="group flex cursor-pointer items-center space-x-2.5">
                      <input class="h-4 w-4 cursor-pointer accent-primary" type="radio" name="radio-origin" :checked="filters.origin === o.value" @change="selectOrigin(o.value)"/>
                      <span class="text-sm font-medium text-[var(--muted-foreground)] group-hover:text-[var(--foreground)]">{{ o.label }}</span>
                    </label>
                  </li>
                </ul>
              </div>
            </Transition>
          </div>

          <div class="apple-sheet rounded-2xl px-4 py-3" :class="{ '!border-primary/40': sortTouched }">
            <button type="button" :aria-expanded="sidebarOpen.sort" class="flex w-full items-center justify-between text-sm font-bold text-[var(--foreground)] focus:outline-none" @click="toggleSidebar('sort')">
              Sort by
              <svg class="size-4 text-[var(--muted-foreground)] transition-transform duration-300" :class="sidebarOpen.sort ? '-rotate-90' : 'rotate-0'" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M15.5 19l-7-7 7-7"></path></svg>
            </button>
            <Transition @enter="onSidebarEnter" @after-enter="onSidebarAfterEnter" @leave="onSidebarLeave">
              <div v-if="sidebarOpen.sort" class="overflow-hidden">
                <ul class="space-y-2 pt-3">
                  <li v-for="s in SORTS" :key="s.value">
                    <label class="group flex cursor-pointer items-center space-x-2.5">
                      <input class="h-4 w-4 cursor-pointer accent-primary" type="radio" name="radio-sort" :checked="filters.sort === s.value" @change="selectSort(s.value)"/>
                      <span class="text-sm font-medium text-[var(--muted-foreground)] group-hover:text-[var(--foreground)]">{{ s.label }}</span>
                    </label>
                  </li>
                </ul>
              </div>
            </Transition>
          </div>
        </div>

        <!-- RESULTS -->
        <div class="mb-5 h-full w-full">
          <div class="flex h-full w-full flex-col">
            <div v-if="chips.length" class="mb-3 flex flex-wrap gap-2">
              <button v-for="chip in chips" :key="chip.key" type="button" class="apple-chip cursor-pointer hover:border-primary/50 hover:text-primary" @click="chip.clear">
                {{ chip.label }} ×
              </button>
            </div>

            <div class="mb-4 text-sm font-medium text-[var(--muted-foreground)]">
              <template v-if="loading">Searching…</template>
              <template v-else><span class="font-bold text-[var(--foreground)] tabular-nums">{{ displayedTotal }}</span> results found</template>
            </div>

            <div v-if="errorMsg" class="mb-4 flex items-center justify-between rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-300">
              <span>{{ errorMsg }}</span>
              <button type="button" class="apple-pill text-xs font-semibold" @click="applyFiltersNow">Retry</button>
            </div>

            <div v-if="loading" class="grid grid-cols-2 gap-4 sm:grid-cols-[repeat(auto-fill,minmax(130px,1fr))] md:grid-cols-[repeat(auto-fill,minmax(150px,1fr))] xl:grid-cols-[repeat(auto-fill,minmax(165px,1fr))]">
              <div v-for="n in 36" :key="n" class="mb-6 animate-pulse">
                <div class="mb-3 aspect-[3/4] w-full rounded-2xl bg-[var(--apple-fill)]"></div>
                <div class="h-3 w-4/5 rounded bg-[var(--apple-fill)]"></div>
              </div>
            </div>

            <div v-else-if="!results.length" class="flex flex-1 flex-col justify-center py-20 items-center text-center">
              <div class="apple-sheet mb-6 flex h-16 w-16 items-center justify-center rounded-2xl">
                <svg class="h-8 w-8 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              </div>
              <h3 class="mb-2 text-xl font-bold text-[var(--foreground)]">No Results Found</h3>
              <p class="mb-6 max-w-[280px] text-sm text-[var(--muted-foreground)]">We couldn't find any anime that matches your current filters.</p>
              <button type="button" class="apple-btn-secondary rounded-full px-5 py-2 text-sm font-semibold" @click="resetFilters">
                Reset Filters
              </button>
            </div>

            <div v-else class="grid grid-cols-2 gap-4 sm:grid-cols-[repeat(auto-fill,minmax(130px,1fr))] md:grid-cols-[repeat(auto-fill,minmax(150px,1fr))] xl:grid-cols-[repeat(auto-fill,minmax(165px,1fr))]">
              <div v-for="anime in results" :key="anime.id" class="mb-6">
                <MediaCard
                  :media="anime"
                  :is-flipped="flippedId === anime.id"
                  @toggle-flip="toggleFlip"
                />
              </div>
            </div>

            <!-- Pagination -->
            <div v-if="!loading && results.length && totalPages > 1" class="mt-2 flex justify-center pb-8">
              <div class="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous page"
                  :disabled="currentPage === 1"
                  class="apple-pill flex h-10 w-10 items-center justify-center !p-0 disabled:cursor-not-allowed disabled:opacity-40"
                  @click="goToPrevPage"
                >
                  <svg fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="h-4 w-4"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5"></path></svg>
                </button>

                <template v-for="item in pageItems" :key="item.type === 'page' ? `page-${item.value}` : `ellipsis-${item.key}`">
                  <button
                    v-if="item.type === 'page'"
                    type="button"
                    :class="['flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold transition-all', item.value === currentPage ? 'bg-primary text-white shadow-md shadow-primary/25' : 'apple-pill !p-0']"
                    @click="goToPage(item.value)"
                  >
                    {{ item.value }}
                  </button>
                  <button v-else type="button" disabled class="apple-pill flex h-10 w-10 cursor-default items-center justify-center !p-0 opacity-60">...</button>
                </template>

                <button
                  type="button"
                  aria-label="Next page"
                  :disabled="currentPage === totalPages"
                  class="apple-pill flex h-10 w-10 items-center justify-center !p-0 disabled:cursor-not-allowed disabled:opacity-40"
                  @click="goToNextPage"
                >
                  <svg fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="h-4 w-4"><path stroke-linecap="round" stroke-linejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5"></path></svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>

<style scoped>
.anime-title,
.anime-title-marquee {
  transition: opacity 150ms ease;
}
.anime-title-text {
  display: inline-block;
}
.anime-title-text.title-marquee {
  animation: title-marquee-scroll 4s ease-in-out infinite;
}
@keyframes title-marquee-scroll {
  0%, 10% { transform: translateX(0); }
  40%, 52% { transform: translateX(calc(-1 * var(--marquee-distance, 0px))); }
  85%, 100% { transform: translateX(0); }
}
</style>
