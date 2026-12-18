<template>
  <div class="pt-20 text-[var(--foreground)]">
    <div v-if="error" class="px-4 py-16 text-center text-sm text-[var(--muted-foreground)] sm:px-6">
      Couldn't load the manga feed. Please try again shortly.
    </div>

    <template v-else>
      <!-- ================= Hero (Apple Books / TV+ Framed Showcase) ================= -->
      <section class="mx-auto max-w-[1640px] px-3 pt-2 pb-6 sm:px-6">
        <div
          v-if="pending"
          class="h-[62vh] w-full animate-pulse rounded-[28px] bg-[var(--apple-fill)] sm:h-[58vh] lg:h-[66vh]"
        />
        <div
          v-else
          aria-label="Hero carousel"
          class="relative h-[62vh] w-full overflow-hidden rounded-[28px] shadow-[var(--apple-shadow-popover)] ring-1 ring-black/10 dark:ring-white/10 select-none sm:h-[58vh] lg:h-[66vh] cursor-grab touch-pan-y bg-[#0b0b0f]"
          :class="heroDragging && 'cursor-grabbing'"
          role="region"
          @mouseenter="heroPaused = true"
          @mouseleave="heroPaused = false"
          @pointerdown="onHeroDragStart"
          @pointermove="onHeroDragMove"
          @pointerup="onHeroDragEnd"
          @pointercancel="onHeroDragEnd"
          @pointerleave="onHeroDragEnd"
        >
          <template v-for="(manga, index) in heroSlides" :key="manga.id">
            <!-- Mobile: full-bleed cover -->
            <div
              aria-hidden="true"
              class="absolute inset-0 bg-cover bg-top sm:hidden"
              :style="{
                backgroundImage: `url(${getThumbnail(manga)})`,
                opacity: index === heroActive ? 1 : 0,
                transition: 'opacity 700ms ease-in-out',
              }"
            >
              <div class="absolute inset-0 bg-gradient-to-t from-black/90 via-black/65 to-black/25" />
            </div>

            <!-- Desktop / landscape: blurred cover backdrop + right-aligned showcase cover -->
            <div
              aria-hidden="true"
              class="absolute inset-0 hidden sm:block"
              :style="{
                opacity: index === heroActive ? 1 : 0,
                transition: 'opacity 700ms ease-in-out',
              }"
            >
              <div
                class="absolute inset-0 scale-110 bg-cover bg-center blur-3xl brightness-[0.45]"
                :style="{ backgroundImage: `url(${getThumbnail(manga)})` }"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent" />
              <div class="absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-transparent" />

              <div class="absolute inset-0 hidden items-center justify-end pr-12 sm:flex lg:pr-24 xl:pr-32">
                <div class="relative">
                  <div
                    aria-hidden="true"
                    class="absolute -inset-6 rounded-full opacity-40 blur-3xl"
                    :style="{ backgroundColor: posterColors[manga.id] || 'var(--primary)' }"
                  />
                  <img
                    :src="getThumbnail(manga)"
                    :alt="getMangaTitle(manga.title)"
                    loading="lazy"
                    decoding="async"
                    class="relative aspect-[2/3] h-[280px] rounded-2xl object-cover shadow-2xl ring-1 ring-white/15 sm:h-[340px] lg:h-[400px] xl:h-[460px]"
                  />
                </div>
              </div>
            </div>
          </template>

          <div class="absolute right-0 bottom-0 left-0 p-6 sm:p-10 lg:p-14">
            <div
              v-for="(manga, index) in heroSlides"
              :key="manga.id"
              :aria-hidden="index !== heroActive"
              class="absolute right-6 bottom-6 left-6 max-w-2xl text-center sm:right-auto sm:bottom-10 sm:left-10 sm:max-w-[52%] sm:text-left lg:bottom-14 lg:left-14"
              :style="{
                opacity: index === heroActive ? 1 : 0,
                transform: index === heroActive ? 'translateY(0px)' : 'translateY(12px)',
                transition: 'opacity 500ms ease-out 150ms, transform 500ms ease-out 150ms',
                pointerEvents: index === heroActive ? 'auto' : 'none',
              }"
            >
              <div class="mb-3 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <span
                  v-if="manga.type"
                  class="rounded-full border border-white/15 bg-black/55 px-3 py-1 text-xs font-semibold text-white uppercase backdrop-blur-md"
                >
                  {{ manga.type }}
                </span>
                <span
                  v-if="manga.isAdult"
                  class="rounded-full bg-red-600/90 px-3 py-1 text-xs font-semibold text-white"
                >
                  18+
                </span>
              </div>

              <h1 class="mb-5 line-clamp-2 text-2xl leading-tight font-bold tracking-tight text-white sm:text-4xl lg:text-5xl drop-shadow-md">
                {{ getMangaTitle(manga.title) }}
              </h1>

              <div class="mt-4 flex flex-nowrap items-center justify-center gap-3 sm:justify-start">
                <NuxtLink
                  :to="`/manga/${manga.slug || manga.id}`"
                  class="apple-btn-primary rounded-full px-6 py-2.5 text-sm font-semibold sm:px-7 sm:py-3"
                >
                  <svg
                    aria-hidden="true"
                    class="size-4"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 7v14" />
                    <path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z" />
                  </svg>
                  <span>Read Now</span>
                </NuxtLink>

                <NuxtLink
                  :to="`/manga/${manga.slug || manga.id}`"
                  class="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/15 px-6 py-2.5 text-sm font-semibold text-white backdrop-blur-xl transition-all hover:bg-white/25 active:scale-95 sm:px-7 sm:py-3"
                >
                  <svg
                    aria-hidden="true"
                    class="size-4"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    viewBox="0 0 24 24"
                  >
                    <path d="M5 12h14" />
                    <path d="M12 5v14" />
                  </svg>
                  <span>Details</span>
                </NuxtLink>
              </div>
            </div>
          </div>

          <div class="absolute top-4 right-4 z-40 flex gap-2 sm:top-auto sm:bottom-16 sm:right-10">
            <button
              aria-label="Previous slide"
              class="flex size-9 items-center justify-center rounded-full border border-white/20 bg-black/45 text-white backdrop-blur-xl transition-all hover:bg-black/70 active:scale-95"
              @click="heroPrev"
            >
              <svg aria-hidden="true" class="size-4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
            <button
              aria-label="Next slide"
              class="flex size-9 items-center justify-center rounded-full border border-white/20 bg-black/45 text-white backdrop-blur-xl transition-all hover:bg-black/70 active:scale-95"
              @click="heroNext"
            >
              <svg aria-hidden="true" class="size-4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>

          <div class="absolute right-6 bottom-6 hidden items-center gap-1.5 sm:right-10 sm:bottom-10 sm:flex">
            <button
              v-for="(manga, index) in heroSlides"
              :key="manga.id"
              :aria-label="`Go to ${getMangaTitle(manga.title)}`"
              class="h-1.5 rounded-full bg-white/35 transition-[width,background-color] duration-300 hover:bg-white/60"
              :class="index === heroActive ? 'w-7 !bg-white' : 'w-1.5'"
              @click="heroActive = index"
            />
          </div>
        </div>
      </section>

      <!-- ================= Main content + sidebar ================= -->
      <div class="mx-auto grid max-w-[1640px] grid-cols-1 gap-7 px-4 sm:px-6 lg:grid-cols-12">
        <div class="space-y-10 lg:col-span-8 xl:col-span-9">
          <!-- Continue Reading Section -->
          <section v-if="continueReadingManga.length > 0">
            <div class="mb-4 flex items-center justify-between">
              <div class="flex items-center gap-2.5">
                <div class="h-5 w-1.5 rounded-full bg-primary" />
                <h2 class="text-xl font-bold tracking-tight text-[var(--foreground)] sm:text-2xl">
                  Continue Reading
                </h2>
              </div>
              <NuxtLink
                to="/continue-reading"
                class="rounded-full px-3 py-1 text-xs font-semibold text-[var(--muted-foreground)] transition-colors hover:bg-[var(--apple-fill)] hover:text-primary"
              >
                View all →
              </NuxtLink>
            </div>

            <div class="flex -ms-4 ml-0 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory pb-2">
              <div
                v-for="item in continueReadingManga"
                :key="item.id"
                data-slot="carousel-item"
                role="group"
                aria-roledescription="slide"
                class="min-w-0 shrink-0 grow-0 ps-4 basis-[55%] pl-4 sm:basis-[44%] md:basis-1/3 lg:basis-1/4 snap-start"
                data-embla-slide=""
              >
                <NuxtLink :to="item.href" class="group/cw relative block select-none">
                  <div class="relative cursor-pointer">
                    <div class="relative aspect-video overflow-hidden rounded-2xl shadow-[var(--apple-shadow)] ring-1 ring-black/10 dark:ring-white/10">
                      <img
                        loading="lazy"
                        decoding="async"
                        :src="item.cover"
                        class="h-full w-full transform object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/cw:scale-105 opacity-100"
                        :alt="item.title"
                      >
                      <div class="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />

                      <div class="absolute inset-0 flex items-center justify-center bg-black/35 opacity-0 backdrop-blur-[2px] transition-opacity duration-300 group-hover/cw:opacity-100">
                        <span class="flex size-11 items-center justify-center rounded-full bg-primary text-white shadow-lg shadow-primary/40">
                          <svg class="h-5 w-5 translate-x-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"></path></svg>
                        </span>
                      </div>

                      <div class="absolute top-2 left-2 rounded-full bg-black/60 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-md">
                        {{ item.ageRating }}
                      </div>

                      <button
                        type="button"
                        @click.prevent="removeContinueReading(item)"
                        class="absolute top-2 right-2 flex size-7 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md transition-all duration-200 hover:bg-primary md:opacity-0 md:group-hover/cw:opacity-100"
                        aria-label="Remove from continue reading"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                          <path d="M18 6 6 18"></path><path d="m6 6 12 12"></path>
                        </svg>
                      </button>

                      <div class="absolute right-0 bottom-0 left-0 h-1 bg-white/25">
                        <div class="h-full bg-primary transition-[width] duration-500" :style="{ width: `${item.progressPercentage}%` }"></div>
                      </div>

                      <div class="absolute right-2 bottom-2.5 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">
                        {{ item.timeString }}
                      </div>
                    </div>
                    <h3 class="mt-2 truncate text-sm font-semibold text-[var(--foreground)] transition-colors group-hover/cw:text-primary">
                      {{ item.title }}
                    </h3>
                  </div>
                </NuxtLink>
              </div>
            </div>
          </section>

          <section v-for="section in gridSections" :key="section.key">
            <div class="mb-4 flex items-center justify-between">
              <div class="flex items-center gap-2.5">
                <div class="h-5 w-1.5 rounded-full bg-primary" />
                <h2 class="text-xl font-bold tracking-tight text-[var(--foreground)] sm:text-2xl">
                  {{ section.title }}
                </h2>
              </div>
              <div class="flex items-center gap-1.5">
                <button
                  aria-label="Previous"
                  class="apple-pill flex size-8 items-center justify-center !p-0 disabled:pointer-events-none disabled:opacity-35"
                  :disabled="pages[section.key] === 0"
                  @click="pages[section.key]--"
                >
                  <svg aria-hidden="true" class="size-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">
                    <path d="m15 18-6-6 6-6" />
                  </svg>
                </button>
                <button
                  aria-label="Next"
                  class="apple-pill flex size-8 items-center justify-center !p-0 disabled:pointer-events-none disabled:opacity-35"
                  :disabled="pages[section.key] >= pageCount(section) - 1"
                  @click="pages[section.key]++"
                >
                  <svg aria-hidden="true" class="size-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                </button>
              </div>
            </div>

            <div class="relative">
              <div class="grid select-none grid-cols-2 gap-4 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-6">
                <div v-for="item in pagedItems(section)" :key="item.id" class="mb-4">
                  <MediaCard
                    :media="item"
                    :is-flipped="flippedId === item.id"
                    @toggle-flip="toggleFlip"
                  />
                </div>
              </div>

              <p v-if="!section.items.length" class="py-10 text-center text-sm text-[var(--muted-foreground)]">
                Nothing to show right now.
              </p>
            </div>
          </section>
        </div>

        <!-- ---- Right: Apple Maps Inspector Place Card ---- -->
        <div class="hidden space-y-6 md:col-span-4 md:block xl:col-span-3">
          <div class="apple-sheet rounded-[24px] p-5 min-h-[480px]">
            <div class="mb-4 flex items-center justify-between border-b border-[var(--border)] pb-3.5">
              <h2 class="text-lg font-bold tracking-tight text-[var(--foreground)]">Most Bookmarked</h2>
            </div>

            <div class="space-y-2.5">
              <div v-for="(manga, index) in mostBookmarkedList" :key="manga.id">
                <button
                  class="group relative flex w-full items-center gap-3 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--apple-surface-subtle)] p-2.5 text-left transition-all duration-300 hover:-translate-y-0.5 hover:bg-[var(--apple-surface-strong)] hover:shadow-[var(--apple-shadow)]"
                  :style="{ '--hover-color': posterColors[manga.id] || 'var(--primary)' }"
                  @click="navigateTo(`/manga/${manga.slug || manga.id}`)"
                >
                  <div
                    class="flex size-8 shrink-0 items-center justify-center rounded-xl text-sm font-bold transition-colors"
                    :class="index < 3 ? 'bg-primary text-white shadow-sm shadow-primary/25' : 'bg-[var(--apple-fill)] text-[var(--muted-foreground)] group-hover:text-primary'"
                  >
                    {{ index + 1 }}
                  </div>

                  <div class="h-14 w-10 shrink-0 overflow-hidden rounded-lg bg-[var(--apple-fill)] ring-1 ring-black/10 dark:ring-white/10">
                    <img
                      v-if="manga.cover || getThumbnail(manga)"
                      :src="getThumbnail(manga)"
                      :alt="getMangaTitle(manga.title)"
                      class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>

                  <div class="flex min-w-0 flex-1 flex-col gap-1">
                    <h3 class="line-clamp-1 text-sm font-semibold text-[var(--foreground)] transition-colors group-hover:text-primary">
                      {{ getMangaTitle(manga.title) }}
                    </h3>
                    <div class="flex flex-wrap items-center gap-2 text-xs">
                      <span v-if="manga.type" class="text-[var(--muted-foreground)] uppercase">
                        {{ manga.type }}
                      </span>
                      <span
                        v-if="manga.isAdult"
                        class="rounded-full bg-red-600/85 px-1.5 py-0.5 text-[10px] font-bold text-white"
                      >
                        18+
                      </span>
                    </div>
                  </div>

                  <div class="flex size-7 shrink-0 items-center justify-center rounded-full bg-[var(--apple-fill)] text-[var(--muted-foreground)] opacity-0 transition-all duration-200 group-hover:text-primary group-hover:opacity-100">
                    <svg class="size-3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">
                      <path d="M12 7v14" />
                      <path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z" />
                    </svg>
                  </div>
                </button>
              </div>

              <p v-if="!mostBookmarkedList.length" class="py-6 text-center text-xs text-[var(--muted-foreground)]">
                Nothing bookmarked yet.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div class="h-10" />
    </template>
  </div>
</template>

<script setup>
useHead({ title: 'Manga — Kuroto' })

function getMangaTitle(title) {
  if (typeof title === 'string') return title
  return title?.english || title?.userPreferred || title?.romaji || 'Untitled'
}

const config = useRuntimeConfig()

const API_URL = `${config.public.mangaVaultApiBase}/atsu/home`
const { data: response, pending, error } = await useFetch(API_URL)
const homeData = computed(() => response.value?.data)

const HERO_LIMIT = 10
const heroSlides = computed(() => (homeData.value?.trending_carousel?.items ?? []).slice(0, HERO_LIMIT))
const heroActive = ref(0)
const heroPaused = ref(false)
let heroTimer = null

function heroNext() {
  if (!heroSlides.value.length) return
  heroActive.value = (heroActive.value + 1) % heroSlides.value.length
}
function heroPrev() {
  if (!heroSlides.value.length) return
  heroActive.value = (heroActive.value - 1 + heroSlides.value.length) % heroSlides.value.length
}

onMounted(() => {
  heroTimer = setInterval(() => {
    if (!heroPaused.value) heroNext()
  }, 6000)
})
onBeforeUnmount(() => {
  if (heroTimer) clearInterval(heroTimer)
})

const heroDragging = ref(false)
const HERO_DRAG_THRESHOLD = 60
let heroDragStartX = 0
let heroDragMoved = false

function onHeroDragStart(evt) {
  if (evt.target?.closest?.('a, button')) return
  heroDragging.value = true
  heroDragMoved = false
  heroDragStartX = evt.clientX
  heroPaused.value = true
}
function onHeroDragMove(evt) {
  if (!heroDragging.value) return
  if (Math.abs(evt.clientX - heroDragStartX) > 5) heroDragMoved = true
}
function onHeroDragEnd(evt) {
  if (!heroDragging.value) return
  const delta = evt.clientX - heroDragStartX
  if (heroDragMoved && Math.abs(delta) > HERO_DRAG_THRESHOLD) {
    if (delta < 0) heroNext()
    else heroPrev()
  }
  heroDragging.value = false
  heroPaused.value = false
}

const GRID_SECTION_KEYS = [
  { key: 'hot_updates', fallbackTitle: 'Hot Updates' },
  { key: 'recently_updated', fallbackTitle: 'Recently Updated' },
  { key: 'top_rated', fallbackTitle: 'Top Rated' },
  { key: 'popular', fallbackTitle: 'Popular' },
  { key: 'recently_added', fallbackTitle: 'Recently Added' },
]
const gridSections = computed(() =>
  GRID_SECTION_KEYS.map(({ key, fallbackTitle }) => ({
    key,
    title: homeData.value?.[key]?.title || fallbackTitle,
    items: homeData.value?.[key]?.items ?? [],
  }))
)
const PAGE_SIZE = 12
const pages = reactive({
  hot_updates: 0,
  recently_updated: 0,
  top_rated: 0,
  popular: 0,
  recently_added: 0,
})

function pageCount(section) {
  return Math.max(1, Math.ceil(section.items.length / PAGE_SIZE))
}
function pagedItems(section) {
  const start = pages[section.key] * PAGE_SIZE
  return section.items.slice(start, start + PAGE_SIZE).map(item => ({
    id: item.id,
    href: `/manga/${item.slug || item.id}`,
    title: getMangaTitle(item.title),
    cover: getThumbnail(item),
    ageRating: item.type,
    format: item.isAdult ? '18+' : undefined,
    type: 'MANGA',
    isManga: true,
    isAdult: item.isAdult
  }))
}

const flippedId = ref(null)
function toggleFlip(id) {
  flippedId.value = flippedId.value === id ? null : id
}

const continueReadingManga = ref([])

onMounted(() => {
  const { getLocalData } = useProgressSync()
  const localData = getLocalData()
  
  const localEntries = Object.values(localData).map(item => ({
    id: item.id,
    title: item.extraData?.title || 'Unknown',
    cover: item.extraData?.cover || '',
    progress: item.progress || 0,
    chId: item.extraData?.chId || item.ch,
    pgno: item.pgno || item.extraData?.pgno || 1,
    updatedAt: Math.floor(item.updatedAt / 1000) || 0,
    type: item.type,
    slug: item.id
  }))

  const mergedEntries = localEntries
    .filter(entry => entry.type === 'manga')
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, 4)

  continueReadingManga.value = mergedEntries.map(entry => {
    return {
      ...entry,
      id: entry.id,
      href: `/manga/${entry.id}/${entry.chId || entry.progress}`,
      title: getMangaTitle(entry.title),
      cover: getThumbnail(entry),
      ageRating: `Ch. ${entry.progress}`,
      type: 'MANGA',
      isManga: true,
      timeString: `Page ${entry.pgno}`,
      progressPercentage: 100
    }
  })
})

async function removeContinueReading(item) {
  const { removeProgress } = useProgressSync()
  await removeProgress({ type: 'manga', id: item.id })
  continueReadingManga.value = continueReadingManga.value.filter(m => m.id !== item.id)
}

const mostBookmarkedList = computed(() => (homeData.value?.most_bookmarked?.items ?? []).slice(0, 10))
const posterColors = reactive({})

function rgbToHsl(r, g, b) {
  r /= 255
  g /= 255
  b /= 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  let h = 0
  let s = 0
  const d = max - min
  if (d !== 0) {
    s = d / (1 - Math.abs(2 * l - 1))
    switch (max) {
      case r:
        h = ((g - b) / d) % 6
        break
      case g:
        h = (b - r) / d + 2
        break
      default:
        h = (r - g) / d + 4
    }
    h *= 60
    if (h < 0) h += 360
  }
  return { h, s, l }
}

function hslToRgb(h, s, l) {
  const c = (1 - Math.abs(2 * l - 1)) * s
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = l - c / 2
  let r = 0
  let g = 0
  let b = 0
  if (h < 60) [r, g, b] = [c, x, 0]
  else if (h < 120) [r, g, b] = [x, c, 0]
  else if (h < 180) [r, g, b] = [0, c, x]
  else if (h < 240) [r, g, b] = [0, x, c]
  else if (h < 300) [r, g, b] = [x, 0, c]
  else [r, g, b] = [c, 0, x]
  return {
    r: Math.round((r + m) * 255),
    g: Math.round((g + m) * 255),
    b: Math.round((b + m) * 255),
  }
}

function extractDominantColor(imageUrl) {
  return new Promise((resolve) => {
    if (!imageUrl || !import.meta.client) {
      resolve(null)
      return
    }
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      try {
        const size = 32
        const canvas = document.createElement('canvas')
        canvas.width = size
        canvas.height = size
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, size, size)
        const { data: pixels } = ctx.getImageData(0, 0, size, size)

        const buckets = new Map()
        for (let i = 0; i < pixels.length; i += 4) {
          const r = pixels[i]
          const g = pixels[i + 1]
          const b = pixels[i + 2]
          const a = pixels[i + 3]
          if (a < 200) continue

          const max = Math.max(r, g, b)
          const min = Math.min(r, g, b)
          const lightness = (max + min) / 2
          if (lightness > 250 || lightness < 90) continue

          const key = `${r >> 4}-${g >> 4}-${b >> 4}`
          const bucket = buckets.get(key) || { r: 0, g: 0, b: 0, count: 0 }
          bucket.r += r
          bucket.g += g
          bucket.b += b
          bucket.count += 1
          buckets.set(key, bucket)
        }

        let best = null
        let bestScore = -1
        for (const bucket of buckets.values()) {
          if (bucket.count < 3) continue
          const r = bucket.r / bucket.count
          const g = bucket.g / bucket.count
          const b = bucket.b / bucket.count
          const { s, l } = rgbToHsl(r, g, b)
          const lightnessWeight = Math.max(0.15, 1 - Math.abs(l - 0.72) * 1.6)
          const score = bucket.count * Math.pow(s, 1.4) * lightnessWeight
          if (score > bestScore) {
            bestScore = score
            best = { r, g, b }
          }
        }

        if (!best) {
          resolve(null)
          return
        }

        const hsl = rgbToHsl(best.r, best.g, best.b)
        const vibrant = hslToRgb(
          hsl.h,
          Math.min(1, hsl.s * 1.15 + 0.2),
          Math.min(0.82, Math.max(0.62, hsl.l))
        )
        resolve(`rgb(${vibrant.r}, ${vibrant.g}, ${vibrant.b})`)
      } catch {
        resolve(null)
      }
    }
    img.onerror = () => resolve(null)
    img.src = imageUrl
  })
}

async function ensurePosterColors(list) {
  for (const manga of list) {
    if (!manga?.id || manga.id in posterColors) continue
    const coverUrl = getThumbnail(manga)
    const color = await extractDominantColor(coverUrl)
    posterColors[manga.id] = color
  }
}

const thumbnailMap = reactive({})

function getThumbnail(item) {
  if (!item) return ''
  let raw = ''
  if (item.id && thumbnailMap[item.id]) {
    raw = thumbnailMap[item.id]
  } else if (item.cover) {
    raw = item.cover
  }
  if (!raw) return ''
  
  if (raw.includes('/posters/') && !raw.includes('/static/posters/')) {
    raw = raw.replace('/posters/', '/static/posters/')
  }
  if (raw.includes('/banners/') && !raw.includes('/static/banners/')) {
    raw = raw.replace('/banners/', '/static/banners/')
  }

  if (raw.startsWith(config.public.proxyApiBase)) return raw
  
  if (raw.startsWith('/')) {
    raw = 'https://cdn.atsu.moe' + raw
  } else if (raw.startsWith('https://atsu.moe/')) {
    raw = raw.replace('https://atsu.moe/', 'https://cdn.atsu.moe/')
  }
  
  return `${config.public.proxyApiBase}/proxy?url=${encodeURIComponent(raw)}&ref=https://www.atsu.moe`
}

async function fetchThumbnailForManga(item) {
  if (!item || !item.id) return
  const title = getMangaTitle(item.title)
  if (!title) return
  try {
    const res = await fetch(`${config.public.mangaVaultApiBase}/atsu/search?keyword=${encodeURIComponent(title)}`)
    if (!res.ok) return
    const json = await res.json()
    const match = json?.data?.items?.find(i => i.id === item.id || i.slug === item.slug || i.id === item.slug)
    if (match?.cover) {
      thumbnailMap[item.id] = match.cover
      const color = await extractDominantColor(match.cover)
      if (color) posterColors[item.id] = color
    }
  } catch (e) {}
}

async function resolveAllThumbnails() {
  if (!homeData.value) return
  const allItems = [
    ...(homeData.value.trending_carousel?.items ?? []),
    ...(homeData.value.most_bookmarked?.items ?? []),
    ...(homeData.value.hot_updates?.items ?? []),
    ...(homeData.value.recently_updated?.items ?? []),
    ...(homeData.value.top_rated?.items ?? []),
    ...(homeData.value.popular?.items ?? []),
    ...(homeData.value.recently_added?.items ?? []),
  ]

  const uniqueMap = new Map()
  for (const item of allItems) {
    if (item?.id && !uniqueMap.has(item.id)) {
      uniqueMap.set(item.id, item)
    }
  }

  const itemsToFetch = Array.from(uniqueMap.values())
  const batchSize = 5
  for (let i = 0; i < itemsToFetch.length; i += batchSize) {
    const batch = itemsToFetch.slice(i, i + batchSize)
    await Promise.all(batch.map(item => fetchThumbnailForManga(item)))
  }
}

watch(homeData, () => {
  if (homeData.value) {
    resolveAllThumbnails()
  }
}, { immediate: true })

watch(heroSlides, (list) => ensurePosterColors(list), { immediate: true })
watch(mostBookmarkedList, (list) => ensurePosterColors(list), { immediate: true })
</script>
