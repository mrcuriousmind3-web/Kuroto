<template>
  <Teleport to="body">
    <div
      class="rpage-root"
      ref="readerRoot"
      :class="{ 'is-fullscreen': isFullscreen, 'rpage-root--flow': settings.direction === 'ttb' && !loadingManga && !mangaError }"
    >
      <div v-if="loadingManga" class="rpage-state">
        <div class="rpage-spinner" aria-hidden="true"></div>
        <p>Loading manga…</p>
      </div>
      <div v-else-if="mangaError" class="rpage-state">
        <p>{{ mangaError }}</p>
        <button type="button" class="rpage-retry" @click="loadManga">Try again</button>
      </div>
      <div v-else-if="!currentGroup" class="rpage-state">
        <p>Chapter {{ chapterNum }} couldn't be found for {{ manga?.title }}.</p>
        <NuxtLink :to="`/manga/${mangaId}`" class="rpage-retry">Back to manga</NuxtLink>
      </div>
      <template v-else>
        <!-- Reader viewport -->
        <div 
          class="rpage-viewport" 
          ref="readerViewport"
          :class="{ 'rpage-viewport--scrollable': settings.direction === 'ttb' }"
          @click="onViewportClick" 
          @mousedown="onDragStart"
          @mousemove="onDragMove"
          @mouseup="onDragEnd"
          @mouseleave="onDragEnd"
          @touchstart="onTouchStart"
          @touchmove="onTouchMove"
          @touchend="onTouchEnd"
        >
          <div v-if="loadingPages" class="rpage-state rpage-state--overlay">
            <div class="rpage-spinner" aria-hidden="true"></div>
            <p>Loading pages…</p>
          </div>
          <div v-else-if="pagesError" class="rpage-state rpage-state--overlay">
            <p>{{ pagesError }}</p>
            <button type="button" class="rpage-retry" @click="loadPages">Try again</button>
          </div>
          <div v-else-if="!pages.length" class="rpage-state rpage-state--overlay">
            <p>No pages found for this chapter.</p>
          </div>
          <!-- Continuous top-to-bottom mode -->
          <div v-else-if="settings.direction === 'ttb'" class="rpage-stage rpage-stage--ttb" :style="{ zoom: zoomLevel }">
            <div
              v-for="(src, i) in pages"
              :key="src + i"
              class="rpage-page"
              :ref="el => (pageEls[i] = el)"
              :data-index="i"
            >
              <img
                :src="src"
                :alt="`Page ${i + 1}`"
                class="rpage-page-img"
                :class="{ 'is-greyscale': settings.greyscale }"
                draggable="false"
                loading="lazy"
              />
            </div>
            <div class="rpage-boundary rpage-boundary--ttb">
              <div class="rpage-boundary__buttons">
                <button type="button" class="rpage-boundary__btn" v-if="prevChapterLabel" @click.stop="goPrevChapter">
                  &laquo; Ch. {{ prevChapterLabel }}
                </button>
                <button type="button" class="rpage-boundary__btn" v-if="nextChapterLabel" @click.stop="goNextChapter">
                  Ch. {{ nextChapterLabel }} &raquo;
                </button>
              </div>
              <p class="rpage-boundary__comments">Powered by Kuroto</p>
            </div>
          </div>
          <!-- Paginated LTR / RTL mode -->
          <div v-else class="rpage-stage rpage-stage--paged" :style="{ transform: `translate(${panX}px, ${panY}px) scale(${zoomLevel})`, transformOrigin: 'center center' }">
            <div class="rpage-swipe-track" :style="{ transform: `translateX(${visualX}px)` }">
              <div v-for="slot in visibleSlots" :key="slot.key" class="rpage-spread-slot" :style="{ transform: `translateX(${slot.offset * 100}%)` }">
                <div v-if="slot.isBoundary" class="rpage-boundary">
                  <div class="rpage-boundary__buttons">
                    <button type="button" class="rpage-boundary__btn" v-if="prevChapterLabel" @click.stop="goPrevChapter">
                      &laquo; Ch. {{ prevChapterLabel }}
                    </button>
                    <button type="button" class="rpage-boundary__btn" v-if="nextChapterLabel" @click.stop="goNextChapter">
                      Ch. {{ nextChapterLabel }} &raquo;
                    </button>
                  </div>
                  <p class="rpage-boundary__comments">Powered by Kuroto</p>
                </div>
                <div v-else-if="slot.pages.length" class="rpage-spread" :class="`rpage-spread--${slot.forceSingle ? 'single' : settings.layout}`">
                  <img
                    v-for="(src, si) in slot.pages"
                    :key="slot.key + '-' + src + si"
                    :src="src"
                    :alt="`Page ${slot.targetIdx + 1}`"
                    class="rpage-page-img"
                    :class="{ 'is-greyscale': settings.greyscale }"
                    draggable="false"
                  />
                </div>
              </div>
            </div>
          </div>
          <div v-if="settings.dim > 0 && pages.length" class="rpage-dim-overlay" :style="{ opacity: settings.dim / 100 }"></div>
        </div>

        <!-- Progress Bar -->
        <div
          v-if="settings.progressPos !== 'off' && pages.length"
          class="rpage-progress"
          :class="[`rpage-progress--${settings.progressPos}`]"
          aria-label="Page progress"
          @dblclick.stop
        >
          <button
            v-for="(src, i) in pages"
            :key="src + i"
            type="button"
            class="rpage-progress__seg"
            :class="{ 'is-active': isPageActive(i), 'is-read': isPageRead(i) }"
            :title="`Page ${i + 1}`"
            :aria-label="`Go to page ${i + 1}`"
            @click.stop="gotoRawPage(i)"
          ></button>
        </div>

        <div
          v-if="settings.progressPos !== 'off' && pages.length"
          class="rpage-progress-current mono"
          :class="{ 'is-hidden': controlsHidden && !anyPanelOpen }"
        >
          {{ currentPageLabel }}
        </div>

        <!-- Zoom & Autoscroll Controls -->
        <div class="rpage-zoomctl" :class="{ 'is-hidden': controlsHidden && !anyPanelOpen }">
          <button 
            v-if="settings.direction === 'ttb' && settings.autoScroll"
            type="button" 
            class="rpage-zoomctl__btn" 
            :class="{ 'is-active': autoScrollActive }"
            :title="autoScrollActive ? 'Pause Auto Scroll' : 'Start Auto Scroll'"
            @click="toggleAutoScroll"
          >
            <svg v-if="!autoScrollActive" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
            <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>
          </button>
          <div class="rpage-zoomctl__divider" v-if="settings.direction === 'ttb' && settings.autoScroll"></div>
          <button type="button" class="rpage-zoomctl__btn" title="Zoom In" aria-label="Zoom in" @click="zoomIn">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="11" y1="8" x2="11" y2="14"></line><line x1="8" y1="11" x2="14" y2="11"></line></svg>
          </button>
          <button type="button" class="rpage-zoomctl__btn rpage-zoomctl__val" title="Reset Zoom" @click="resetZoom">
            {{ Math.round(zoomLevel * 100) }}%
          </button>
          <button type="button" class="rpage-zoomctl__btn" title="Zoom Out" aria-label="Zoom out" @click="zoomOut">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="8" y1="11" x2="14" y2="11"></line></svg>
          </button>
        </div>

        <!-- Floating Controls -->
        <div
          class="rpage-floatctl"
          role="toolbar"
          aria-label="Reader controls"
          :class="{ 'is-hidden': controlsHidden && !anyPanelOpen }"
        >
          <div class="rpage-floatctl__row">
            <button type="button" class="rpage-floatctl__btn" :disabled="!hasPrevChapter" aria-label="Previous chapter" title="Previous chapter" @click="goPrevChapter">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"></path></svg>
            </button>
            <button type="button" class="rpage-floatctl__chap" aria-label="Chapter list" title="Chapter list" @click="togglePanel('chapters')">
              <span class="mono">Ch.{{ chapterNum }}</span>
              <span class="rpage-floatctl__chap-total mono"> / {{ chapterIds.length }}</span>
            </button>
            <button type="button" class="rpage-floatctl__btn" :disabled="!hasNextChapter" aria-label="Next chapter" title="Next chapter" @click="goNextChapter">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"></path></svg>
            </button>
          </div>
          <div class="rpage-floatctl__col">
            <NuxtLink to="/manga" class="rpage-floatctl__btn" aria-label="Home" title="Manga Home">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-8 9 8"></path><path d="M5 10v10a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V10"></path></svg>
            </NuxtLink>
            <NuxtLink :to="`/manga/${mangaId}`" class="rpage-floatctl__btn" aria-label="Manga page" title="Manga page">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 5a1 1 0 0 1 1-1h6a3 3 0 0 1 3 3v14a3 3 0 0 0-3-3H3a1 1 0 0 1-1-1V5z"></path><path d="M22 5a1 1 0 0 0-1-1h-6a3 3 0 0 0-3 3v14a3 3 0 0 1 3-3h6a1 1 0 0 1 1-1V5z"></path></svg>
            </NuxtLink>
            <button type="button" class="rpage-floatctl__btn" :class="{ 'is-active': showChapters }" aria-label="Chapter list" title="Chapter list" @click="togglePanel('chapters')">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><circle cx="4" cy="6" r="1"></circle><circle cx="4" cy="12" r="1"></circle><circle cx="4" cy="18" r="1"></circle></svg>
            </button>
            <button type="button" class="rpage-floatctl__btn rpage-floatctl__btn--fs" :class="{ 'is-active': isFullscreen }" :aria-label="isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'" :title="isFullscreen ? 'Exit fullscreen (F)' : 'Fullscreen (F)'" @click="toggleFullscreen">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 4 4 4 4 9"></polyline><polyline points="15 4 20 4 20 9"></polyline><polyline points="4 15 4 20 9 20"></polyline><polyline points="20 15 20 20 15 20"></polyline></svg>
            </button>
            <button type="button" class="rpage-floatctl__btn" :class="{ 'is-active': showSettings }" aria-label="Settings" title="Settings" @click="togglePanel('settings')">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8 1.7 1.7 0 0 0 1.5 1h.1a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"></path></svg>
            </button>
            <button type="button" class="rpage-floatctl__btn" :class="{ 'is-active': showHelp }" aria-label="Help" title="Help (?)" @click="togglePanel('help')">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><path d="M9.5 9a2.5 2.5 0 1 1 4.3 1.7c-.8.8-1.8 1.3-1.8 2.3"></path><circle cx="12" cy="17" r="0.6" fill="currentColor" stroke="none"></circle></svg>
            </button>
          </div>
        </div>

        <MangaReaderModals
          ref="modalsRef"
          :show-settings="showSettings"
          :show-chapters="showChapters"
          :show-help="showHelp"
          :settings="settings"
          :progress-options="progressOptions"
          :available-scanlators="availableScanlators"
          :effective-scan-id="effectiveScanId"
          :all-providers-key="ALL_PROVIDERS_KEY"
          v-model:active-scan-id="activeScanId"
          v-model:chapter-search-query="chapterSearchQuery"
          :sort-order="sortOrder"
          :filtered-chapter-groups="filteredChapterGroups"
          :current-chapter="currentChapter"
          :current-group="currentGroup"
          :scanlator-name="scanlatorName"
          @close="closeAllPanels"
          @after-enter="onTransitionAfterEnter"
          @toggle-sort="toggleSortOrder"
          @select-chapter="goToChapter"
        />
      </template>
    </div>
  </Teleport>
</template>

<script setup>
import '~/assets/css/manga-reader.css'

definePageMeta({
  layout: 'lander'
})
const config = useRuntimeConfig()
const API_BASE = config.public.mangaVaultApiBase
const route = useRoute()
const mangaId = computed(() => String(route.params.id))
const chapterParam = computed(() => String(route.params.ch))

const manga = ref(null)
const loadingManga = ref(true)
const mangaError = ref('')
const pages = ref([])
const imageDimensions = reactive({})
const loadingPages = ref(true)
const pagesError = ref('')
const activeScanId = ref(null)
const ALL_PROVIDERS_KEY = '__all__'

const availableScanlators = computed(() => {
  if (!manga.value?.chapters) return []
  const seen = []
  for (const c of manga.value.chapters) {
    if (!seen.includes(c.scanId)) seen.push(c.scanId)
  }
  const names = manga.value.scanlators || []
  return seen.map((scanId, idx) => ({
    scanId,
    name: names[idx] || `Scanlator ${idx + 1}`
  }))
})
const scanlatorNameMap = computed(() => {
  const map = new Map()
  availableScanlators.value.forEach(s => map.set(s.scanId, s.name))
  return map
})
function scanlatorName(scanId) {
  return scanlatorNameMap.value.get(scanId) || 'Unknown'
}

const effectiveScanId = computed(() => {
  if (activeScanId.value !== null) return activeScanId.value
  const currentCh = manga.value?.chapters?.find(c => c.id === chapterParam.value)
  if (currentCh) return currentCh.scanId
  return availableScanlators.value.length > 0 ? availableScanlators.value[0].scanId : null
})

const allChapterGroups = computed(() => {
  if (!manga.value?.chapters) return []
  const scanOrder = availableScanlators.value.map(s => s.scanId)
  const map = new Map()
  for (const c of manga.value.chapters) {
    if (!map.has(c.number)) map.set(c.number, [])
    map.get(c.number).push(c)
  }
  return [...map.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([number, entries]) => ({
      number,
      entries: [...entries].sort((a, b) => scanOrder.indexOf(a.scanId) - scanOrder.indexOf(b.scanId))
    }))
})

const chapterGroups = computed(() => {
  if (effectiveScanId.value === ALL_PROVIDERS_KEY) return allChapterGroups.value
  return allChapterGroups.value
    .map(g => ({ ...g, entries: g.entries.filter(e => e.scanId === effectiveScanId.value) }))
    .filter(g => g.entries.length)
})
const chapterIds = computed(() => allChapterGroups.value.map(g => g.entries[0].id))
const chapterSearchQuery = ref('')
const sortOrder = ref('asc')
function toggleSortOrder() {
  sortOrder.value = sortOrder.value === 'desc' ? 'asc' : 'desc'
}
const filteredChapterGroups = computed(() => {
  const q = chapterSearchQuery.value.trim().toLowerCase()
  let list = chapterGroups.value
  if (q) {
    list = list.filter(g => {
      if (String(g.number).toLowerCase().includes(q)) return true
      return g.entries.some(e => (e.title || '').toLowerCase().includes(q))
    })
  }
  return sortOrder.value === 'desc' ? [...list].reverse() : list
})
const currentGroup = computed(() => {
  if (!allChapterGroups.value.length) return null
  return allChapterGroups.value.find(g => g.entries.some(e => e.id === chapterParam.value)) || null
})
const currentChapterIndex = computed(() =>
  currentGroup.value ? allChapterGroups.value.findIndex(g => g.number === currentGroup.value.number) : -1
)
const currentChapter = computed(() => {
  const group = currentGroup.value
  if (!group) return null
  return group.entries.find(e => e.id === chapterParam.value) || group.entries[0]
})
const chapterNum = computed(() => currentGroup.value?.number ?? chapterParam.value)
const hasPrevChapter = computed(() => currentChapterIndex.value > 0)
const hasNextChapter = computed(() =>
  currentChapterIndex.value !== -1 && currentChapterIndex.value < chapterIds.value.length - 1
)
const prevChapterLabel = computed(() => hasPrevChapter.value ? allChapterGroups.value[currentChapterIndex.value - 1].number : null)
const nextChapterLabel = computed(() => hasNextChapter.value ? allChapterGroups.value[currentChapterIndex.value + 1].number : null)
function goToChapter(id) {
  showChapters.value = false
  navigateTo(`/manga/${mangaId.value}/${id}`)
}
function goPrevChapter() {
  if (hasPrevChapter.value) goToChapter(chapterIds.value[currentChapterIndex.value - 1])
}
function goNextChapter() {
  if (hasNextChapter.value) goToChapter(chapterIds.value[currentChapterIndex.value + 1])
}
async function loadManga() {
  loadingManga.value = true
  mangaError.value = ''
  try {
    const res = await $fetch(`${API_BASE}/atsu/manga/${mangaId.value}/details`)
    manga.value = res.data
  } catch (e) {
    console.error('[reader] failed to load manga details', e)
    mangaError.value = "Couldn't load this manga. It may not exist, or the source is unreachable."
  } finally {
    loadingManga.value = false
  }
}
function processImageDimensions() {
  if (settings.autoDetectSpread && pages.value.length) {
    pages.value.forEach((src, i) => {
      if (!imageDimensions[i]) {
        const img = new Image()
        img.onload = () => { imageDimensions[i] = { w: img.width, h: img.height } }
        img.src = src
      }
    })
  }
}
async function loadPages() {
  pageEls.value = []
  activeRawIndex.value = 0
  currentPageIndex.value = 0
  Object.keys(imageDimensions).forEach(k => delete imageDimensions[k])
  if (!currentChapter.value) {
    pages.value = []
    loadingPages.value = false
    return
  }
  loadingPages.value = true
  pagesError.value = ''
  pages.value = []
  try {
    const res = await $fetch(`${API_BASE}/atsu/manga/${mangaId.value}/chapter/${currentChapter.value.id}/images`)
    pages.value = res.data || []
    processImageDimensions()
  } catch (e) {
    console.error('[reader] failed to load chapter pages', e)
    pagesError.value = "Couldn't load pages for this chapter."
  } finally {
    loadingPages.value = false
    nextTick(() => {
      scrollReaderTop()
      setupObserver()
    })
  }
}
const { saveProgress } = useProgressSync()
let watchTime = 0
let watchInterval = null
const syncCurrentMangaProgress = async () => {
  if (manga.value && currentChapter.value) {
    await saveProgress({
      type: 'manga',
      id: mangaId.value,
      progress: Number(chapterNum.value),
      currentEpisode: Number(chapterNum.value),
      time: watchTime,
      status: 'Reading',
      extraData: {
        title: manga.value.title,
        cover: manga.value.cover || manga.value.coverImage,
        pgno: currentPageIndex.value + 1,
        mediaStatus: 'UNKNOWN',
        mangaId: mangaId.value,
        chId: currentChapter.value.id,
        imgUrl: manga.value.cover || manga.value.coverImage,
      }
    })
  }
}
watch(chapterParam, () => {
  watchTime = 0
  loadPages()
  syncCurrentMangaProgress()
})
onMounted(() => {
  watchInterval = setInterval(() => {
    watchTime += 1
    if (watchTime % 30 === 0) {
      syncCurrentMangaProgress()
    }
  }, 1000)
  watch(manga, (val) => {
    if (val) syncCurrentMangaProgress()
  }, { once: true })
})
onUnmounted(() => {
  if (watchInterval) clearInterval(watchInterval)
  syncCurrentMangaProgress()
})
useHead(() => ({
  title: manga.value ? `${manga.value.title} - Chapter ${chapterNum.value} - Kuroto` : 'Manga Reader - Kuroto',
  titleTemplate: '%s',
  meta: [
    { name: 'description', content: `Read ${manga.value?.title || 'manga'} chapter ${chapterNum.value} free online on Kuroto.` },
    { property: 'og:image', content: manga.value?.coverImage || manga.value?.cover || '/og.svg' }
  ]
}))

const settings = reactive({
  direction: 'ltr',
  layout: 'single',
  doubleOffset: false,
  autoDetectSpread: false,
  progressPos: 'left',
  preload: 'some',
  greyscale: false,
  dim: 0,
  autoScroll: false,
  autoScrollSpeed: 3
})
const SETTINGS_KEY = 'kuroto:rpage-settings'
function restoreSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY) || localStorage.getItem('rpage:settings')
    if (raw) Object.assign(settings, JSON.parse(raw))
    if (settings.progressPos === 'right') settings.progressPos = 'left'
  } catch {}
}
watch(settings, (val) => {
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(val)) } catch {}
}, { deep: true })
watch(() => settings.autoDetectSpread, (val) => {
  if (val) processImageDimensions()
})
const progressOptions = [
  { value: 'left', label: 'Left', icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5v14"></path><path d="M19 12H7"></path><path d="M11 7l-5 5 5 5"></path></svg>' },
  { value: 'top', label: 'Top', icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3h14"></path><path d="M12 7v12"></path><path d="M7 11l5-5 5 5"></path></svg>' },
  { value: 'bottom', label: 'Bottom', icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21h14"></path><path d="M12 17V5"></path><path d="M7 13l5 5 5-5"></path></svg>' },
  { value: 'off', label: 'Off', icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"></circle><line x1="6.5" y1="6.5" x2="17.5" y2="17.5"></line></svg>' }
]

const zoomLevel = ref(1)
const panX = ref(0)
const panY = ref(0)
function clampPan(x, y) {
  const vp = readerViewport.value
  const vw = vp?.clientWidth || (typeof window !== 'undefined' ? window.innerWidth : 0)
  const vh = vp?.clientHeight || (typeof window !== 'undefined' ? window.innerHeight : 0)
  const maxX = Math.max(0, (vw * (zoomLevel.value - 1)) / 2)
  const maxY = Math.max(0, (vh * (zoomLevel.value - 1)) / 2)
  return {
    x: Math.min(maxX, Math.max(-maxX, x)),
    y: Math.min(maxY, Math.max(-maxY, y))
  }
}
function zoomIn() { if (zoomLevel.value < 10) zoomLevel.value = parseFloat((zoomLevel.value + 0.25).toFixed(2)) }
function zoomOut() { if (zoomLevel.value > 0.5) zoomLevel.value = parseFloat((zoomLevel.value - 0.25).toFixed(2)) }
function resetZoom() { zoomLevel.value = 1 }
watch(zoomLevel, (val) => {
  if (val <= 1) {
    panX.value = 0
    panY.value = 0
  } else {
    const clamped = clampPan(panX.value, panY.value)
    panX.value = clamped.x
    panY.value = clamped.y
  }
})

const autoScrollActive = ref(false)
let autoScrollTimer = null
function startAutoScroll() {
  stopAutoScroll()
  autoScrollActive.value = true
  autoScrollTimer = requestAnimationFrame(performAutoScroll)
}
function stopAutoScroll() {
  autoScrollActive.value = false
  if (autoScrollTimer) { cancelAnimationFrame(autoScrollTimer); autoScrollTimer = null }
}
function toggleAutoScroll() { autoScrollActive.value ? stopAutoScroll() : startAutoScroll() }
function performAutoScroll() {
  if (!autoScrollActive.value) return
  window.scrollBy(0, settings.autoScrollSpeed * 0.8)
  autoScrollTimer = requestAnimationFrame(performAutoScroll)
}
watch(() => settings.autoScroll, (val) => {
  if (val && settings.direction === 'ttb') startAutoScroll()
  else stopAutoScroll()
})
watch(() => settings.direction, (val) => { if (val !== 'ttb') stopAutoScroll() })

const displayGroups = computed(() => {
  const out = []
  if (settings.layout === 'double') {
    let i = 0
    let applyOffset = settings.doubleOffset
    if (settings.autoDetectSpread && pages.value.length > 0) {
      const dim = imageDimensions[0]
      applyOffset = dim ? dim.h > dim.w : true
    }
    if (applyOffset && pages.value.length) {
      out.push({ pages: [pages.value[0]], rawStart: 0, forceSingle: true })
      i = 1
    }
    while (i < pages.value.length) {
      let isWide = false
      if (settings.autoDetectSpread && imageDimensions[i]) {
        isWide = imageDimensions[i].w > imageDimensions[i].h * 1.1
      }
      if (isWide) {
        out.push({ pages: [pages.value[i]], rawStart: i, forceSingle: true })
        i += 1
      } else if (i + 1 < pages.value.length) {
        let nextIsWide = false
        if (settings.autoDetectSpread && imageDimensions[i + 1]) {
          nextIsWide = imageDimensions[i + 1].w > imageDimensions[i + 1].h * 1.1
        }
        if (nextIsWide) {
          out.push({ pages: [pages.value[i]], rawStart: i, forceSingle: false })
          i += 1
        } else {
          out.push({ pages: pages.value.slice(i, i + 2), rawStart: i, forceSingle: false })
          i += 2
        }
      } else {
        out.push({ pages: [pages.value[i]], rawStart: i, forceSingle: false })
        i += 1
      }
    }
  } else {
    pages.value.forEach((src, i) => out.push({ pages: [src], rawStart: i, forceSingle: false }))
  }
  if (pages.value.length > 0) {
    out.push({ isBoundary: true, pages: [], rawStart: pages.value.length, forceSingle: true })
  }
  return out
})
const totalDisplayPages = computed(() => displayGroups.value.length)
const currentPageIndex = ref(0)
function findDisplayIndexForRaw(rawIndex) {
  const groups = displayGroups.value
  for (let idx = 0; idx < groups.length; idx++) {
    const g = groups[idx]
    if (g.isBoundary) continue
    if (rawIndex >= g.rawStart && rawIndex < g.rawStart + g.pages.length) return idx
  }
  return 0
}
const visibleSlots = computed(() => {
  const slots = []
  const isRtl = settings.direction === 'rtl'
  for (let offset = -2; offset <= 2; offset++) {
    const pageDelta = isRtl ? -offset : offset
    const targetIdx = currentPageIndex.value + pageDelta
    const group = (targetIdx >= 0 && targetIdx < displayGroups.value.length) ? displayGroups.value[targetIdx] : null
    const pagesList = group ? (isRtl && group.pages.length > 1 ? [...group.pages].reverse() : group.pages) : []
    slots.push({ offset, targetIdx, pages: pagesList, isBoundary: group?.isBoundary, forceSingle: group?.forceSingle, key: `slot-${offset}-${targetIdx}` })
  }
  return slots
})
function stepPage(delta) {
  const next = currentPageIndex.value + delta
  if (next < 0 || next >= totalDisplayPages.value) return
  currentPageIndex.value = next
  panX.value = 0
  panY.value = 0
  scrollReaderTop()
}
let lastRawIndex = 0
watch(currentPageIndex, (idx) => {
  const g = displayGroups.value[idx]
  if (g && !g.isBoundary) lastRawIndex = g.rawStart
}, { immediate: true })
watch([() => settings.layout, () => settings.doubleOffset, () => settings.autoDetectSpread], () => {
  nextTick(() => {
    const newIdx = findDisplayIndexForRaw(lastRawIndex)
    currentPageIndex.value = Math.max(0, Math.min(newIdx, totalDisplayPages.value - 1))
  })
})

const isDragging = ref(false)
const isAnimating = ref(false)
const visualX = ref(0)
const hasDraggedFar = ref(false)
let dragStartX = 0
let lastX = 0
let lastTime = 0
let currentVelocityX = 0
const isPanning = ref(false)
let dragStartY = 0
let panStartX = 0
let panStartY = 0
let overscrollX = 0

function turnPageFromOverscroll(amount) {
  if (Math.abs(amount) < 70) return
  const isRtl = settings.direction === 'rtl'
  const steps = Math.sign(amount)
  const pageDelta = isRtl ? -steps : steps
  const targetPageIndex = currentPageIndex.value - pageDelta
  if (targetPageIndex < 0 || targetPageIndex >= totalDisplayPages.value) return
  currentPageIndex.value = targetPageIndex
  panX.value = 0
  panY.value = 0
  scrollReaderTop()
}
function handleStart(x, y) {
  if (settings.direction === 'ttb' || isAnimating.value) return
  if (zoomLevel.value > 1) {
    isPanning.value = true
    hasDraggedFar.value = false
    dragStartX = x
    dragStartY = y
    panStartX = panX.value
    panStartY = panY.value
    overscrollX = 0
    return
  }
  isDragging.value = true
  hasDraggedFar.value = false
  dragStartX = x
  lastX = x
  lastTime = performance.now()
  currentVelocityX = 0
}
function handleMove(x, y) {
  if (isPanning.value) {
    const dx = x - dragStartX
    const dy = y - dragStartY
    if (Math.abs(dx) > 8 || Math.abs(dy) > 8) hasDraggedFar.value = true
    const rawX = panStartX + dx
    const rawY = panStartY + dy
    const clamped = clampPan(rawX, rawY)
    panX.value = clamped.x
    panY.value = clamped.y
    overscrollX = rawX - clamped.x
    return
  }
  if (!isDragging.value) return
  const now = performance.now()
  const dt = now - lastTime
  const dx = x - dragStartX
  if (Math.abs(dx) > 8) hasDraggedFar.value = true
  if (dt > 0) currentVelocityX = currentVelocityX * 0.5 + ((lastX - x) / dt) * 0.5
  lastX = x
  lastTime = now
  visualX.value = dx
}
function handleEnd() {
  if (isPanning.value) {
    isPanning.value = false
    turnPageFromOverscroll(overscrollX)
    overscrollX = 0
    return
  }
  if (!isDragging.value) return
  isDragging.value = false
  const viewportWidth = readerViewport.value?.clientWidth || window.innerWidth
  const currentV = visualX.value
  const absV = Math.abs(currentV)
  const absVelocity = Math.abs(currentVelocityX)
  const isRtl = settings.direction === 'rtl'
  if (absV > viewportWidth * 0.18 || absVelocity > 0.25) {
    const rawStep = Math.round(currentV / viewportWidth)
    const stepDirection = Math.sign(currentV) || (currentVelocityX > 0 ? 1 : -1)
    const steps = rawStep !== 0 ? rawStep : stepDirection
    const targetX = steps * viewportWidth
    const pageDelta = isRtl ? -steps : steps
    const targetPageIndex = currentPageIndex.value - pageDelta
    if (targetPageIndex < 0 || targetPageIndex >= totalDisplayPages.value) {
      animateTo(0)
      return
    }
    animateTo(targetX, () => {
      currentPageIndex.value = targetPageIndex
      visualX.value = 0
      panX.value = 0
      panY.value = 0
      scrollReaderTop()
    })
  } else {
    animateTo(0)
  }
}
function animateTo(targetX, callback) {
  isAnimating.value = true
  const startX = visualX.value
  const dist = targetX - startX
  const duration = Math.min(380, Math.max(200, Math.abs(dist) * 0.45))
  const startTime = performance.now()
  function step(now) {
    const elapsed = now - startTime
    const progress = Math.min(1, elapsed / duration)
    const ease = 1 - Math.pow(1 - progress, 3)
    visualX.value = startX + dist * ease
    if (progress < 1) requestAnimationFrame(step)
    else {
      visualX.value = targetX
      isAnimating.value = false
      if (callback) callback()
    }
  }
  requestAnimationFrame(step)
}
function onDragStart(e) { if (e.button === 0) { e.preventDefault(); handleStart(e.clientX, e.clientY) } }
function onDragMove(e) { if (isDragging.value || isPanning.value) { e.preventDefault(); handleMove(e.clientX, e.clientY) } }
function onDragEnd() { handleEnd() }
function onTouchStart(e) { if (e.touches.length === 1) handleStart(e.touches[0].clientX, e.touches[0].clientY) }
function onTouchMove(e) { if ((isDragging.value || isPanning.value) && e.touches.length === 1) handleMove(e.touches[0].clientX, e.touches[0].clientY) }
function onTouchEnd() { handleEnd() }

const readerViewport = ref(null)
function scrollReaderTop() {
  if (settings.direction === 'ttb') window.scrollTo({ top: 0, behavior: 'instant' })
  else readerViewport.value?.scrollTo({ top: 0, behavior: 'instant' })
}
const showSettings = ref(false)
const showChapters = ref(false)
const showHelp = ref(false)
const modalsRef = ref(null)
const anyPanelOpen = computed(() => showSettings.value || showChapters.value || showHelp.value)
function togglePanel(name) {
  const map = { settings: showSettings, chapters: showChapters, help: showHelp }
  const willOpen = !map[name].value
  showSettings.value = false
  showChapters.value = false
  showHelp.value = false
  if (willOpen) map[name].value = true
}
function onTransitionAfterEnter() {
  if (showChapters.value) {
    modalsRef.value?.chaptersBodyEl?.querySelector('.is-current')?.scrollIntoView({ block: 'center', behavior: 'auto' })
  }
}
function closeAllPanels() {
  showSettings.value = false
  showChapters.value = false
  showHelp.value = false
}

const readerRoot = ref(null)
const isFullscreen = ref(false)
function toggleFullscreen() {
  if (!document.fullscreenElement) readerRoot.value?.requestFullscreen?.()
  else document.exitFullscreen?.()
}
function onFullscreenChange() { isFullscreen.value = !!document.fullscreenElement }
function applyBodyScrollLock() {
  if (typeof document === 'undefined') return
  const lock = settings.direction !== 'ttb'
  document.documentElement.style.overflow = lock ? 'hidden' : ''
  document.body.style.overflow = lock ? 'hidden' : ''
}
watch(() => settings.direction, () => applyBodyScrollLock())

const activeRawIndex = ref(0)
function isPageActive(rawIndex) {
  if (settings.direction === 'ttb') return rawIndex === activeRawIndex.value
  const group = displayGroups.value[currentPageIndex.value]
  if (!group || group.isBoundary) return false
  return rawIndex >= group.rawStart && rawIndex < group.rawStart + group.pages.length
}
function isPageRead(rawIndex) {
  if (settings.direction === 'ttb') return rawIndex < activeRawIndex.value
  const group = displayGroups.value[currentPageIndex.value]
  if (!group) return false
  if (group.isBoundary) return true
  return rawIndex < group.rawStart
}
function gotoRawPage(rawIndex) {
  if (settings.direction === 'ttb') scrollToPageEl(rawIndex)
  else {
    currentPageIndex.value = findDisplayIndexForRaw(rawIndex)
    panX.value = 0
    panY.value = 0
    scrollReaderTop()
  }
}
const currentPageLabel = computed(() => {
  if (!pages.value.length) return ''
  if (settings.direction === 'ttb') return `${activeRawIndex.value + 1} / ${pages.value.length}`
  const group = displayGroups.value[currentPageIndex.value]
  if (!group || group.isBoundary) return `${pages.value.length} / ${pages.value.length}`
  const start = group.rawStart + 1
  const end = group.rawStart + group.pages.length
  return start === end ? `${start} / ${pages.value.length}` : `${start}-${end} / ${pages.value.length}`
})

const pageEls = ref([])
let observer = null
function setupObserver() {
  if (observer) { observer.disconnect(); observer = null }
  if (settings.direction !== 'ttb' || typeof IntersectionObserver === 'undefined') return
  observer = new IntersectionObserver((entries) => {
    let best = null
    for (const entry of entries) {
      if (entry.isIntersecting && (!best || entry.intersectionRatio > best.intersectionRatio)) best = entry
    }
    if (best) activeRawIndex.value = Number(best.target.dataset.index)
  }, { threshold: [0.25, 0.5, 0.75] })
  pageEls.value.forEach(el => el && observer.observe(el))
}
watch(() => settings.direction, () => nextTick(setupObserver))
function scrollToPageEl(idx) { pageEls.value[idx]?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }

const controlsHidden = ref(false)
function onViewportClick(e) {
  if (hasDraggedFar.value) { hasDraggedFar.value = false; return }
  if (anyPanelOpen.value) { closeAllPanels(); return }
  if (e.target.closest && e.target.closest('button, a, input, textarea')) return
  if (settings.direction === 'ttb' || zoomLevel.value > 1) {
    controlsHidden.value = !controlsHidden.value
    return
  }
  const rect = (e.currentTarget || readerViewport.value).getBoundingClientRect()
  const x = (e.clientX ?? 0) - rect.left
  const third = rect.width / 3
  if (x < third) settings.direction === 'rtl' ? stepPage(1) : stepPage(-1)
  else if (x > third * 2) settings.direction === 'rtl' ? stepPage(-1) : stepPage(1)
  else controlsHidden.value = !controlsHidden.value
}

watch([pages, () => settings.preload, currentPageIndex], () => {
  if (!pages.value.length || typeof Image === 'undefined') return
  const count = settings.preload === 'all' ? pages.value.length : 4
  const start = settings.direction === 'ttb' ? 0 : currentPageIndex.value * (settings.layout === 'double' ? 2 : 1)
  pages.value.slice(start, start + count).forEach(src => { const img = new Image(); img.src = src })
}, { immediate: true })

function onKeydown(e) {
  const tag = document.activeElement?.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA') return
  switch (e.key) {
    case 'ArrowRight': settings.direction === 'rtl' ? stepPage(-1) : stepPage(1); break
    case 'ArrowLeft': settings.direction === 'rtl' ? stepPage(1) : stepPage(-1); break
    case 'f': case 'F': toggleFullscreen(); break
    case '?': togglePanel('help'); break
    case 'Escape': closeAllPanels(); break
    case '+': case '=': zoomIn(); break
    case '-': case '_': zoomOut(); break
  }
}

onMounted(async () => {
  restoreSettings()
  applyBodyScrollLock()
  await loadManga()
  await loadPages()
  document.addEventListener('keydown', onKeydown)
  document.addEventListener('fullscreenchange', onFullscreenChange)
})
onBeforeUnmount(() => {
  if (typeof document !== 'undefined') {
    document.documentElement.style.overflow = ''
    document.body.style.overflow = ''
  }
  document.removeEventListener('keydown', onKeydown)
  document.removeEventListener('fullscreenchange', onFullscreenChange)
  stopAutoScroll()
  if (observer) observer.disconnect()
})
</script>
