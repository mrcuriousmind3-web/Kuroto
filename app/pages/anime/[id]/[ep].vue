<script setup>
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useWatchlist } from '~/composables/useWatchlist'
import { useAuth } from '~/composables/useAuth'
import { useAniListClient } from '~/composables/useAniListClient'
import WatchDesktopSidebar from '~/components/watch/WatchDesktopSidebar.vue'
import WatchEpisodePanel from '~/components/watch/WatchEpisodePanel.vue'
import WatchMobileAbout from '~/components/watch/WatchMobileAbout.vue'
import WatchBottomSection from '~/components/watch/WatchBottomSection.vue'

const route = useRoute()
const id = computed(() => route.params.id)
const epno = computed(() => Number(route.params.epno) || 1)

function parseEpnoFromLocation() {
  if (typeof window !== 'undefined') {
    const match = window.location.pathname.match(/\/anime\/[^/]+\/(\d+)/)
    if (match) return Number(match[1]) || 1
  }
  return recalledLastEpisode() ?? epno.value
}

const activeEpisode = ref(parseEpnoFromLocation())

function syncEpisodeFromUrl() {
  activeEpisode.value = parseEpnoFromLocation()
}

function rememberLastEpisode(num) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(`kuroto:last-episode:${id.value}`, String(num))
  } catch {}
}

function recalledLastEpisode() {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(`kuroto:last-episode:${id.value}`) || window.localStorage.getItem(`anikage:last-episode:${id.value}`)
    const num = raw ? Number(raw) : null
    return Number.isFinite(num) ? num : null
  } catch {
    return null
  }
}

watch(epno, (newVal) => {
  if (newVal !== activeEpisode.value) activeEpisode.value = newVal
})

function cacheGet(key, maxAgeMs) {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.sessionStorage.getItem(key)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (maxAgeMs && Date.now() - parsed.ts > maxAgeMs) return null
    return parsed.value
  } catch {
    return null
  }
}
function cacheSet(key, value) {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.setItem(key, JSON.stringify({ value, ts: Date.now() }))
  } catch {}
}

const ANIME_CACHE_MAX_AGE = 30 * 60 * 1000
const EPISODES_CACHE_MAX_AGE = 30 * 60 * 1000
const STREAM_CACHE_MAX_AGE = 15 * 60 * 1000

const anime = ref(null)
const pending = ref(true)
const error = ref(null)
const { hydrateMedia, hydrateRemote } = useWatchlist()
const { loggedIn, anilistConnected, localLoggedIn, syncAccountSnapshot, openLoginModal, user } = useAuth()
const { saveScore, fetchMediaListEntry } = useAniListClient()

async function fetchAnime() {
  const cacheKey = `kuroto:cache:anime:${id.value}`
  const cached = cacheGet(cacheKey, ANIME_CACHE_MAX_AGE)
  if (cached) {
    anime.value = cached
    pending.value = false
  } else {
    pending.value = true
  }
  error.value = null
  try {
    const res = await $fetch(`/api/anime/${id.value}`)
    anime.value = res
    await hydrateRemote()
    hydrateMedia(anime.value)
    cacheSet(cacheKey, res)
  } catch (err) {
    if (!cached) error.value = err
  } finally {
    pending.value = false
  }
}

const displayTitle = computed(
  () => anime.value?.title?.english || anime.value?.title?.romaji || anime.value?.title?.native || ''
)

useHead(() => ({
  title: `${displayTitle.value || 'Anime'} - Episode ${activeEpisode.value} - Kuroto`,
  titleTemplate: '%s',
  meta: [
    { name: 'description', content: `Watch ${displayTitle.value || 'anime'} episode ${activeEpisode.value} free online in HD on Kuroto.` },
    { property: 'og:title', content: `${displayTitle.value || 'Anime'} - Episode ${activeEpisode.value} - Kuroto` },
    { property: 'og:image', content: anime.value?.coverImage?.extraLarge || '/og.svg' }
  ]
}))

const genres = computed(() => anime.value?.genres || [])
const categories = computed(() => anime.value?.categories || [])
const studioList = computed(() => anime.value?.studios?.edges || [])

const premieredLabel = computed(() => {
  if (!anime.value?.season || !anime.value?.startDate?.year) return ''
  return `${anime.value.season} ${anime.value.startDate.year}`
})

const startDateLabel = computed(() => {
  const d = anime.value?.startDate
  if (!d || !d.month || !d.day) return ''
  return `${String(d.month).padStart(2, '0')}.${String(d.day).padStart(2, '0')}`
})

const relationEdges = computed(() => anime.value?.relations?.edges || [])
const showAllRelated = ref(false)
const visibleRelated = computed(() =>
  showAllRelated.value ? relationEdges.value : relationEdges.value.slice(0, 5)
)
const hiddenRelatedCount = computed(() => Math.max(relationEdges.value.length - 5, 0))

const MOBILE_SEASONS_VISIBLE_COUNT = 4
const showAllMobileSeasons = ref(false)
const visibleMobileSeasons = computed(() =>
  showAllMobileSeasons.value ? relationEdges.value : relationEdges.value.slice(0, MOBILE_SEASONS_VISIBLE_COUNT)
)
const hiddenMobileSeasonsCount = computed(() => Math.max(relationEdges.value.length - MOBILE_SEASONS_VISIBLE_COUNT, 0))
const showMobileSeasonsToggle = computed(() => relationEdges.value.length > MOBILE_SEASONS_VISIBLE_COUNT)
const mobileSeasonsRef = ref(null)

function toggleMobileSeasons() {
  showAllMobileSeasons.value = !showAllMobileSeasons.value
  nextTick(() => mobileSeasonsRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
}

function relationLabel(type) {
  if (!type) return ''
  return type.split('_').map((w) => w.charAt(0) + w.slice(1).toLowerCase()).join(' ')
}

const episodes = ref([])
const episodesSource = ref(null)
const episodesPending = ref(true)
const episodesError = ref(null)

async function fetchEpisodes() {
  const cacheKey = `kuroto:cache:episodes:${id.value}`
  const cached = cacheGet(cacheKey, EPISODES_CACHE_MAX_AGE)
  if (cached) {
    episodes.value = cached.episodes || []
    episodesSource.value = cached.source || null
    episodesPending.value = false
  } else {
    episodesPending.value = true
  }
  episodesError.value = null
  try {
    const res = await $fetch(`/api/watch/${id.value}`)
    const rawEpisodes = res?.episodes || []
    episodes.value = rawEpisodes
      .slice()
      .sort((a, b) => (epNum(a) ?? 0) - (epNum(b) ?? 0))
      .map((e, i) => ({
        ...e,
        absoluteNumber: epNum(e),
        number: i + 1
      }))
    episodesSource.value = res?.source || null
    cacheSet(cacheKey, { episodes: episodes.value, source: episodesSource.value })
  } catch (err) {
    if (!cached) {
      episodesError.value = err
      episodes.value = []
    }
  } finally {
    episodesPending.value = false
  }
}

function onPreferencesSyncEvent() {
  loadPreferences()
  applyStreamPreferences()
  pushPrefsToPlayer()
}

function onAccountHydratedEvent() {
  loadPreferences()
  applyStreamPreferences()
  pushPrefsToPlayer()
  hydrateRemote()
  loadUserRating()
}

onMounted(() => {
  loadPreferences()
  fetchAnime()
  fetchEpisodes()
  fetchStream()
  loadUserRating()
  countdownInterval = setInterval(() => {
    nowTick.value = Date.now()
  }, 1000)
  window.addEventListener('popstate', syncEpisodeFromUrl)
  window.addEventListener('pageshow', syncEpisodeFromUrl)
  document.addEventListener('visibilitychange', handleVisibilityChange)
  window.addEventListener('message', onCommentTimestampClick)
  window.addEventListener('kuroto:prefs-updated', onPreferencesSyncEvent)
  window.addEventListener('kuroto:account-hydrated', onAccountHydratedEvent)
})

onUnmounted(() => {
  if (countdownInterval) clearInterval(countdownInterval)
  if (typeof document !== 'undefined') document.body.style.overflow = ''
  if (typeof window !== 'undefined') {
    window.removeEventListener('popstate', syncEpisodeFromUrl)
    window.removeEventListener('pageshow', syncEpisodeFromUrl)
    window.removeEventListener('message', onCommentTimestampClick)
    window.removeEventListener('kuroto:prefs-updated', onPreferencesSyncEvent)
    window.removeEventListener('kuroto:account-hydrated', onAccountHydratedEvent)
  }
  if (typeof document !== 'undefined') {
    document.removeEventListener('visibilitychange', handleVisibilityChange)
  }
})

function handleVisibilityChange() {
  if (document.visibilityState === 'visible') syncEpisodeFromUrl()
}

const episodeCount = computed(() => episodes.value.length || anime.value?.episodes || 100)

const displayEpisodes = computed(() => {
  if (episodes.value.length) return episodes.value
  return Array.from({ length: episodeCount.value }, (_, i) => ({
    number: i + 1,
    title: `Episode ${i + 1}`,
    airDate: null,
    thumbnail: null,
    filler: false,
    recap: false
  }))
})

function epNum(e) {
  if (!e) return null
  const raw = e.number ?? e.episode ?? e.episodeNumber ?? e.ep
  const n = Number(raw)
  return Number.isFinite(n) ? n : null
}

const currentEpisode = computed(
  () => displayEpisodes.value.find((e) => epNum(e) === activeEpisode.value) || displayEpisodes.value[0]
)
const currentEpisodeNumber = computed(() => epNum(currentEpisode.value) ?? activeEpisode.value)

const nowTick = ref(Date.now())
let countdownInterval = null

const nextEpisodeAiringAtMs = computed(() => {
  const airingAt = anime.value?.nextAiringEpisode?.airingAt
  return airingAt ? airingAt * 1000 : null
})

const nextEpisodeDateLabel = computed(() => {
  if (!nextEpisodeAiringAtMs.value) return ''
  return new Date(nextEpisodeAiringAtMs.value).toLocaleString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  })
})

const nextEpisodeCountdownLabel = computed(() => {
  if (!nextEpisodeAiringAtMs.value) return ''
  const diff = nextEpisodeAiringAtMs.value - nowTick.value
  if (diff <= 0) return ''
  const totalSeconds = Math.floor(diff / 1000)
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  return `${days} days, ${hours} hours, ${minutes} minutes, ${seconds} seconds`
})

function episodeHref(num) {
  return `/anime/${id.value}/${num}`
}

function goToEpisode(num) {
  if (num === currentEpisodeNumber.value) return
  activeEpisode.value = num
  if (typeof window !== 'undefined' && window.history?.pushState) {
    window.history.pushState({}, '', episodeHref(num))
  }
}

function formatAirDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function episodeThumbnail(ep) {
  return ep.thumbnail || anime.value?.bannerImage || anime.value?.coverImage?.extraLarge || null
}

const episodeSearch = ref('')
const activeRangeIndex = ref(0)
const rangeShowAll = ref(false)

const episodeNumberBounds = computed(() => {
  const nums = displayEpisodes.value.map((e) => epNum(e)).filter((n) => n !== null)
  if (!nums.length) return { min: 1, max: episodeCount.value }
  return { min: Math.min(...nums), max: Math.max(...nums) }
})

const rangeGroups = computed(() => {
  const { min, max } = episodeNumberBounds.value
  const groups = []
  for (let start = min; start <= max; start += 100) {
    groups.push({ start, end: Math.min(start + 99, max) })
  }
  return groups.length ? groups : [{ start: min, end: max }]
})

const activeRangeLabel = computed(() => {
  if (rangeShowAll.value) return 'All Eps'
  const g = rangeGroups.value[activeRangeIndex.value] || rangeGroups.value[0]
  return g ? `${g.start}-${g.end}` : ''
})

function selectRange(i) {
  activeRangeIndex.value = i
  rangeShowAll.value = false
}
function selectAllRange() {
  rangeShowAll.value = true
}

watch(
  currentEpisodeNumber,
  (num) => {
    if (rangeShowAll.value) return
    const idx = rangeGroups.value.findIndex((g) => num >= g.start && num <= g.end)
    if (idx !== -1) activeRangeIndex.value = idx
  },
  { immediate: true }
)

const filteredEpisodes = computed(() => {
  const q = episodeSearch.value.trim().toLowerCase()
  if (q) {
    return displayEpisodes.value.filter(
      (e) => String(epNum(e) ?? '').includes(q) || e.title?.toLowerCase().includes(q)
    )
  }
  if (rangeShowAll.value) return displayEpisodes.value
  const group = rangeGroups.value[activeRangeIndex.value] || rangeGroups.value[0]
  return displayEpisodes.value.filter((e) => epNum(e) >= group.start && epNum(e) <= group.end)
})

function clearEpisodeSearch() { episodeSearch.value = '' }

const hasFillerEpisodes = computed(() => filteredEpisodes.value.some((e) => e.filler))
const hasRecapEpisodes = computed(() => filteredEpisodes.value.some((e) => e.recap))

const episodeViewMode = ref('grid')
const spoilerShield = ref(false)

function episodeHasSub(ep) {
  const v = ep?.hasSub ?? ep?.sub
  return v === undefined ? true : !!v
}
function episodeHasDub(ep) {
  const v = ep?.hasDub ?? ep?.dub
  return v === undefined ? false : !!v
}
function episodeAudioLabel(ep) {
  const sub = episodeHasSub(ep)
  const dub = episodeHasDub(ep)
  if (sub && dub) return 'Sub • Dub'
  if (dub) return 'Dub'
  return 'Sub'
}
function toggleViewMode() {
  episodeViewMode.value = episodeViewMode.value === 'grid' ? 'list' : 'grid'
  savePreferences()
}
function toggleSpoilerShield() {
  spoilerShield.value = !spoilerShield.value
  savePreferences()
}
function isSpoiler() {
  return spoilerShield.value
}

const theaterMode = ref(false)
const theaterRendered = ref(false)
const theaterAnimating = ref(false)
const THEATER_ANIM_MS = 300
let theaterAnimTimeout = null
const playerBoxRef = ref(null)
const theaterBoxRef = ref(null)
const autoPlay = ref(false)
const autoNext = ref(true)
const autoSkipIntro = ref(false)
const autoSkip = ref(false)
const preferDub = ref(false)
const showComments = ref(false)
const preferredCategory = ref('')
const preferredServerLabel = ref('')
const preferredServersByCategory = ref({})

function toggleTheater() { theaterMode.value = !theaterMode.value }
function toggleAutoPlay() {
  autoPlay.value = !autoPlay.value
  sendMessage({ type: 'setAutoPlay', value: autoPlay.value })
  savePreferences()
}
function toggleAutoNext() { autoNext.value = !autoNext.value; savePreferences() }
function toggleAutoSkipIntro() {
  autoSkipIntro.value = !autoSkipIntro.value
  sendMessage({ type: 'setAutoSkipIntro', value: autoSkipIntro.value })
  savePreferences()
}
function toggleAutoSkip() {
  autoSkip.value = !autoSkip.value
  sendMessage({ type: 'setAutoSkipOutro', value: autoSkip.value })
  savePreferences()
}
function enableComments() {
  showComments.value = true
  savePreferences()
}

watch(theaterMode, async (isTheater) => {
  if (typeof document === 'undefined') return
  document.body.style.overflow = isTheater ? 'hidden' : ''
  if (theaterAnimTimeout) {
    clearTimeout(theaterAnimTimeout)
    theaterAnimTimeout = null
  }
  if (isTheater) {
    theaterRendered.value = true
    theaterAnimating.value = false
    await nextTick()
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        theaterAnimating.value = true
      })
    })
  } else {
    theaterAnimating.value = false
    theaterAnimTimeout = setTimeout(() => {
      theaterRendered.value = false
      theaterAnimTimeout = null
    }, THEATER_ANIM_MS)
  }
})

function handleTheaterKeydown(e) {
  if (e.key === 'Escape' && theaterMode.value) toggleTheater()
}
onMounted(() => window.addEventListener('keydown', handleTheaterKeydown))
onUnmounted(() => {
  window.removeEventListener('keydown', handleTheaterKeydown)
  if (theaterAnimTimeout) clearTimeout(theaterAnimTimeout)
})

const streamData = ref(null)
const streamPending = ref(true)
const streamError = ref(null)

async function fetchStream() {
  const currentEpNum = activeEpisode.value
  const cacheKey = `kuroto:cache:stream:${id.value}:${currentEpNum}`
  const cached = cacheGet(cacheKey, STREAM_CACHE_MAX_AGE)
  if (cached) {
    streamData.value = cached
    streamPending.value = false
  } else {
    streamPending.value = true
  }
  streamError.value = null
  try {
    const res = await $fetch(`/api/watch/${id.value}/${currentEpNum}`)
    streamData.value = res
    cacheSet(cacheKey, res)
  } catch (err) {
    if (!cached) {
      streamError.value = err
      streamData.value = null
    }
  } finally {
    streamPending.value = false
  }
  prefetchStream(currentEpNum + 1)
}

async function prefetchStream(nextEpNum) {
  if (nextEpNum > episodeCount.value) return
  const cacheKey = `kuroto:cache:stream:${id.value}:${nextEpNum}`
  if (cacheGet(cacheKey, STREAM_CACHE_MAX_AGE)) return
  try {
    const res = await $fetch(`/api/watch/${id.value}/${nextEpNum}`)
    cacheSet(cacheKey, res)
  } catch {}
}

const { saveProgress, getLocalData } = useProgressSync()
const watchTime = ref(0)
const watchDuration = ref(0)

const watchedThroughEpisode = computed(() => {
  nowTick.value
  try {
    const localData = getLocalData()
    return localData?.[String(id.value)]?.progress || 0
  } catch {
    return 0
  }
})

function isEpisodeWatched(ep) {
  const num = epNum(ep)
  if (num == null) return false
  return num <= watchedThroughEpisode.value && num !== currentEpisodeNumber.value
}

const syncCurrentProgress = async (isComplete = false) => {
  if (anime.value) {
    const timeToSave = isComplete ? 0 : (watchTime.value > 0 ? watchTime.value : undefined)
    await saveProgress({
      type: 'anime',
      id: id.value,
      progress: isComplete ? activeEpisode.value : Math.max(0, activeEpisode.value - 1),
      currentEpisode: activeEpisode.value,
      time: timeToSave,
      duration: watchDuration.value || undefined,
      status: 'Watching',
      extraData: {
        title: anime.value.title.english || anime.value.title.romaji,
        cover: anime.value.coverImage.extraLarge || anime.value.coverImage.large,
        bannerImage: anime.value.bannerImage,
        format: anime.value.format,
        mediaStatus: anime.value.status,
        episodes: anime.value.episodes,
        genres: anime.value.genres,
        meanScore: anime.value.meanScore,
        seasonYear: anime.value.seasonYear,
        season: anime.value.season
      }
    })
  }
}

let hasSeeked = false
watch(activeEpisode, (newVal) => {
  rememberLastEpisode(newVal)
  watchTime.value = 0
  watchDuration.value = 0
  hasSeeked = true
  fetchStream()
  syncCurrentProgress()
})

const iframeRef = ref(null)

function sendMessage(msg) {
  if (iframeRef.value?.contentWindow) {
    iframeRef.value.contentWindow.postMessage({ source: 'anikage-player-host', ...msg }, '*')
  }
}

function pushPrefsToPlayer() {
  sendMessage({ type: 'setAutoSkipIntro', value: autoSkipIntro.value })
  sendMessage({ type: 'setAutoSkipOutro', value: autoSkip.value })
  sendMessage({ type: 'setAutoPlay', value: autoPlay.value })
  if (typeof window !== 'undefined') {
    try {
      const saved = JSON.parse(window.localStorage.getItem('kuroto:player-prefs') || '{}')
      if (saved?.player && typeof saved.player === 'object') {
        sendMessage({ type: 'applyPrefs', payload: saved.player })
      }
    } catch {}
  }
}

let pendingFullscreenRestore = false
let pendingAutoPlayStart = false

function isPlayerFullscreen() {
  if (typeof document === 'undefined') return false
  const fsEl = document.fullscreenElement || document.webkitFullscreenElement
  return !!fsEl && (fsEl === iframeRef.value || !!fsEl.contains?.(iframeRef.value))
}

function requestPlayerFullscreen() {
  const el = iframeRef.value
  if (!el) return
  const request = el.requestFullscreen || el.webkitRequestFullscreen || el.mozRequestFullScreen
  if (request) {
    Promise.resolve(request.call(el)).catch(() => {})
  }
}

watch(autoSkip, (val) => sendMessage({ type: 'setAutoSkipOutro', value: val }))
watch(autoSkipIntro, (val) => sendMessage({ type: 'setAutoSkipIntro', value: val }))
watch(autoPlay, (val) => sendMessage({ type: 'setAutoPlay', value: val }))

function seekBy(deltaSeconds) {
  const target = Math.max(0, watchTime.value + deltaSeconds)
  sendMessage({ type: 'seek', time: watchDuration.value ? Math.min(target, watchDuration.value) : target })
}
function seekToPercent(tenths) {
  if (!watchDuration.value) return
  sendMessage({ type: 'seek', time: (watchDuration.value * tenths) / 10 })
}
function togglePlayback() { sendMessage({ type: 'togglePlay' }) }
function toggleFullscreen() {
  if (isPlayerFullscreen()) {
    const exit = document.exitFullscreen || document.webkitExitFullscreen
    exit?.call(document)
  } else {
    requestPlayerFullscreen()
  }
}
function goToNextEpisode() {
  const next = activeEpisode.value + 1
  if (next <= episodeCount.value) goToEpisode(next)
}
function goToPreviousEpisode() {
  const prev = activeEpisode.value - 1
  if (prev >= 1) goToEpisode(prev)
}

function handlePlayerShortcuts(e) {
  const target = e.target
  const isTyping = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
  if (isTyping || e.ctrlKey || e.metaKey || e.altKey) return

  switch (e.key) {
    case ' ': case 'k': case 'K': e.preventDefault(); togglePlayback(); break
    case 'ArrowLeft': e.preventDefault(); seekBy(-5); break
    case 'ArrowRight': e.preventDefault(); seekBy(5); break
    case 'j': case 'J': seekBy(-10); break
    case 'l': case 'L': seekBy(10); break
    case 'f': case 'F': toggleFullscreen(); break
    case 't': case 'T': toggleTheater(); break
    case 'n': case 'N': goToNextEpisode(); break
    case 'p': case 'P': goToPreviousEpisode(); break
    default:
      if (e.key >= '0' && e.key <= '9') seekToPercent(Number(e.key))
  }
}

onMounted(() => window.addEventListener('keydown', handlePlayerShortcuts))
onUnmounted(() => window.removeEventListener('keydown', handlePlayerShortcuts))

function switchServer() {
  const map = streamData.value?.[activeCategory.value] || {}
  const labels = Object.keys(map)
  if (!labels.length) return
  const currentIdx = activeServerIndexByCategory.value[activeCategory.value] || 0
  if (currentIdx + 1 < labels.length) {
    selectServer(activeCategory.value, currentIdx + 1)
  }
}

const handlePlayerMessage = (e) => {
  if (e.data?.source !== 'anikage-player') return
  const { type, payload, currentTime, duration } = e.data

  if (type === 'time' && currentTime !== undefined) {
    watchTime.value = currentTime
    if (duration) watchDuration.value = duration
    syncCurrentProgress()
  } else if (type === 'ready') {
    if (duration) watchDuration.value = duration
    pushPrefsToPlayer()

    const localData = getLocalData()
    const saved = localData[String(id.value)]
    if (saved && saved.time > 0 && !hasSeeked) {
      const isMatchingEpisode = saved.currentEpisode
        ? saved.currentEpisode === activeEpisode.value
        : (saved.progress === Math.max(0, activeEpisode.value - 1) || saved.progress === activeEpisode.value)
      if (isMatchingEpisode) {
        sendMessage({ type: 'seek', time: saved.time })
        hasSeeked = true
      }
    }

    if (pendingFullscreenRestore) {
      pendingFullscreenRestore = false
      requestPlayerFullscreen()
    }
    if (pendingAutoPlayStart || autoPlay.value) {
      pendingAutoPlayStart = false
      sendMessage({ type: 'play' })
    }
  } else if (type === 'status') {
    if (payload?.ok === true) {
      pushPrefsToPlayer()
    } else if (payload?.ok === false) {
      switchServer()
    }
  } else if (type === 'prefsChange' && payload && typeof payload === 'object') {
    if (typeof payload.autoPlay === 'boolean') autoPlay.value = payload.autoPlay
    if (typeof window !== 'undefined') {
      try {
        const existing = JSON.parse(window.localStorage.getItem('kuroto:player-prefs') || window.localStorage.getItem('anikage:player-prefs') || '{}')
        const nextPrefs = {
          ...existing,
          autoPlay: autoPlay.value,
          player: { ...(existing.player || {}), ...payload },
          updatedAt: Date.now()
        }
        window.localStorage.setItem('kuroto:player-prefs', JSON.stringify(nextPrefs))
        if (localLoggedIn.value) {
          syncAccountSnapshot({ preferences: nextPrefs })
        }
      } catch {}
    }
  } else if (type === 'ended') {
    if (duration) watchDuration.value = duration
    syncCurrentProgress(true)
    if (autoNext.value) {
      const nextEp = activeEpisode.value + 1
      if (nextEp <= episodeCount.value) {
        pendingFullscreenRestore = isPlayerFullscreen()
        pendingAutoPlayStart = true
        goToEpisode(nextEp)
      }
    }
  }
}

onMounted(() => {
  window.addEventListener('message', handlePlayerMessage)
  watch(anime, (val) => { if (val) syncCurrentProgress() }, { once: true })
})
onUnmounted(() => {
  window.removeEventListener('message', handlePlayerMessage)
  syncCurrentProgress()
})

const streamCategories = computed(() => {
  const data = streamData.value || {}
  return Object.keys(data).filter((key) => data[key] && Object.keys(data[key]).length > 0)
})
const displayCategories = computed(() => streamCategories.value)
function categoryServerLabels(category) { return Object.keys(streamData.value?.[category] || {}) }
function categoryLabel(category) { return String(category).replace(/_/g, '-').toUpperCase() }

const activeCategory = ref('sub')
const activeServerIndexByCategory = ref({})
const activeServerLabelByCategory = ref({})

function applyStreamPreferences() {
  const cats = streamCategories.value
  if (!cats.length) return

  let targetCat = ''
  if (
    preferredCategory.value &&
    cats.includes(preferredCategory.value) &&
    String(preferredCategory.value).toLowerCase().includes('dub') === Boolean(preferDub.value)
  ) {
    targetCat = preferredCategory.value
  } else if (preferDub.value) {
    targetCat =
      cats.find((c) => ['dub', 'h-dub', 'h_dub'].includes(c.toLowerCase())) ||
      cats.find((c) => c.toLowerCase().includes('dub')) ||
      cats[0]
  } else {
    targetCat =
      cats.find((c) => ['sub', 'h-sub', 'h_sub'].includes(c.toLowerCase())) ||
      cats.find((c) => !c.toLowerCase().includes('dub')) ||
      cats[0]
  }

  activeCategory.value = targetCat

  const nextIdxMap = { ...activeServerIndexByCategory.value }
  const nextLabelMap = { ...activeServerLabelByCategory.value }
  for (const category of cats) {
    const labels = categoryServerLabels(category)
    if (!labels.length) continue
    const preferredLabel =
      preferredServersByCategory.value[category] ||
      activeServerLabelByCategory.value[category] ||
      preferredServerLabel.value
    let matchedIdx = preferredLabel ? labels.indexOf(preferredLabel) : -1
    if (matchedIdx === -1 && preferredLabel) {
      const targetLower = String(preferredLabel).toLowerCase()
      matchedIdx = labels.findIndex((l) => String(l).toLowerCase() === targetLower)
    }
    const idx = matchedIdx !== -1 ? matchedIdx : 0
    nextIdxMap[category] = idx
    nextLabelMap[category] = labels[idx]
  }
  activeServerIndexByCategory.value = nextIdxMap
  activeServerLabelByCategory.value = nextLabelMap
}

function selectServer(category, index) {
  activeCategory.value = category
  const labels = categoryServerLabels(category)
  const chosenLabel = labels[index]
  activeServerIndexByCategory.value = { ...activeServerIndexByCategory.value, [category]: index }
  activeServerLabelByCategory.value = { ...activeServerLabelByCategory.value, [category]: chosenLabel }
  preferredCategory.value = category
  if (chosenLabel) {
    preferredServerLabel.value = chosenLabel
    preferredServersByCategory.value = { ...preferredServersByCategory.value, [category]: chosenLabel }
  }
  preferDub.value = String(category).toLowerCase().includes('dub')
  savePreferences()
}

watch(streamCategories, () => applyStreamPreferences(), { immediate: true })
watch(streamData, () => applyStreamPreferences(), { immediate: true })
watch(preferDub, () => applyStreamPreferences())

const activeEmbedUrl = computed(() => {
  const map = streamData.value?.[activeCategory.value] || {}
  const labels = Object.keys(map)
  if (!labels.length) return ''
  const idx = activeServerIndexByCategory.value[activeCategory.value] || 0
  return map[labels[idx] || labels[0]] || ''
})

const commentMalId = computed(
  () => streamData.value?.malId ?? streamData.value?.mal_id ?? streamData.value?.malID ?? anime.value?.idMal ?? anime.value?.malId ?? null
)

let commentScriptState = 'idle'
let commentScriptRetries = 0
const COMMENT_SCRIPT_MAX_RETRIES = 3

function loadCommentScript(container) {
  commentScriptState = 'loading'
  const THIRTY_MIN_MS = 30 * 60 * 1000
  const cacheBuster = Math.floor(Date.now() / THIRTY_MIN_MS)

  const script = document.createElement('script')
  script.src = `https://theanimecommunity.com/embed.js?v=${cacheBuster}`
  script.id = 'anime-community-script'
  script.async = true

  script.onload = () => {
    commentScriptState = 'loaded'
    commentScriptRetries = 0
  }
  script.onerror = () => {
    script.remove()
    commentScriptState = 'error'
    if (commentScriptRetries < COMMENT_SCRIPT_MAX_RETRIES) {
      commentScriptRetries += 1
      setTimeout(() => syncCommentSection(), 1000 * commentScriptRetries)
    }
  }
  container.appendChild(script)
}

function syncCommentSection() {
  if (typeof window === 'undefined' || !id.value) return
  window.theAnimeCommunityConfig = {
    AniList_ID: String(id.value),
    ...(commentMalId.value ? { MAL_ID: String(commentMalId.value) } : {}),
    episodeChapterNumber: String(currentEpisodeNumber.value),
    mediaType: 'anime',
    removeBorder: 'true',
    colorScheme: {
      primaryColor: '#000000',
      backgroundColor: '#000000',
      dropDownTextColor: '#ffffff',
      strongTextColor: '#ef4444',
      primaryTextColor: '#ffffff',
      secondaryTextColor: '#a1a1aa',
      iconColor: '#ef4444',
      accentColor: '#ef4444'
    }
  }

  if (commentScriptState === 'loaded') {
    window.theAnimeCommunity?.reload?.()
    return
  }
  if (commentScriptState === 'loading') return

  const container = document.getElementById('anime-community-comment-section')
  if (!container) return
  const existing = document.getElementById('anime-community-script')
  if (existing) existing.remove()
  loadCommentScript(container)
}

watch(anime, async (val) => {
  if (!val) return
  await nextTick()
  syncCommentSection()
})
watch([commentMalId, currentEpisodeNumber], syncCommentSection)

function onCommentTimestampClick(event) {
  if (event?.data?.type === 'TAC-TIMESTAMP-CLICK' && typeof event.data.time === 'number') {
    sendMessage({ type: 'seek', time: event.data.time })
  }
}

const userRating = ref(0)
const baseAvg = computed(() => {
  const raw = anime.value?.meanScore ?? anime.value?.averageScore
  return raw ? raw / 10 : 0
})
const baseVotes = computed(() => anime.value?.popularity ?? 0)
const hasExistingListEntry = ref(false)
const displayAvg = computed(() => baseAvg.value.toFixed(1))
const displayVotes = computed(() => baseVotes.value)
const hoverRating = ref(0)
const ratingPreviewValue = computed(() => hoverRating.value || userRating.value)
const ratingScoreFormat = computed(() => user.value?.mediaListOptions?.scoreFormat || 'POINT_10')

function toAniListScore(value) {
  switch (ratingScoreFormat.value) {
    case 'POINT_100': return value * 10
    case 'POINT_5': return value / 2
    case 'POINT_3': return value <= 4 ? 1 : value <= 7 ? 2 : 3
    default: return value
  }
}
function fromAniListScore(score) {
  if (!score) return 0
  switch (ratingScoreFormat.value) {
    case 'POINT_100': return Math.round(score / 10)
    case 'POINT_5': return Math.round(score * 2)
    case 'POINT_3': return score >= 3 ? 10 : score === 2 ? 6 : 2
    default: return Math.round(score)
  }
}
function formatRatingLabel(value) {
  if (!value) return ''
  const score = toAniListScore(value)
  switch (ratingScoreFormat.value) {
    case 'POINT_100': return `${Math.round(score)}/100`
    case 'POINT_5': return `${Number.isInteger(score) ? score : score.toFixed(1)}/5`
    case 'POINT_3': return score === 3 ? '🙂 Happy' : score === 2 ? '😐 Neutral' : '🙁 Sad'
    default: return `${score}/10`
  }
}

async function rate(value) {
  if (!anilistConnected.value) {
    userRating.value = value
    if (typeof window !== 'undefined') window.localStorage.setItem(`kuroto:rating:${id.value}`, String(value))
    if (localLoggedIn.value) syncAccountSnapshot(null, true)
    return
  }
  const previous = userRating.value
  userRating.value = value
  try {
    await saveScore(Number(id.value), toAniListScore(value), hasExistingListEntry.value ? undefined : 'CURRENT')
    hasExistingListEntry.value = true
    if (typeof window !== 'undefined') window.localStorage.setItem(`kuroto:rating:${id.value}`, String(value))
    if (localLoggedIn.value) syncAccountSnapshot(null, true)
  } catch {
    userRating.value = previous
  }
}

async function loadUserRating() {
  if (typeof window !== 'undefined') {
    const cached = window.localStorage.getItem(`kuroto:rating:${id.value}`) || window.localStorage.getItem(`anikage:rating:${id.value}`)
    if (cached) userRating.value = Number(cached)
  }
  if (!anilistConnected.value) return
  try {
    const entry = await fetchMediaListEntry(Number(id.value))
    if (entry) {
      hasExistingListEntry.value = true
      if (entry.score) userRating.value = fromAniListScore(entry.score)
    }
  } catch {}
}

async function clearRating() {
  if (!userRating.value) return
  const previous = userRating.value
  userRating.value = 0
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(`kuroto:rating:${id.value}`)
    window.localStorage.removeItem(`anikage:rating:${id.value}`)
  }
  if (localLoggedIn.value) syncAccountSnapshot(null, true)
  if (!anilistConnected.value || !hasExistingListEntry.value) return
  try {
    await saveScore(Number(id.value), 0)
  } catch {
    userRating.value = previous
    if (typeof window !== 'undefined') window.localStorage.setItem(`kuroto:rating:${id.value}`, String(previous))
  }
}

watch(anilistConnected, (isConnected) => { if (isConnected) loadUserRating() })

function savePreferences() {
  if (typeof window === 'undefined') return
  try {
    const existing = JSON.parse(window.localStorage.getItem('kuroto:player-prefs') || window.localStorage.getItem('anikage:player-prefs') || '{}')
    const nextPrefs = {
      ...existing,
      autoPlay: autoPlay.value,
      autoNext: autoNext.value,
      preferDub: preferDub.value,
      showComments: showComments.value,
      autoSkipIntro: autoSkipIntro.value,
      autoSkip: autoSkip.value,
      skipIntro: autoSkipIntro.value,
      skipOutro: autoSkip.value,
      episodeViewMode: episodeViewMode.value,
      spoilerShield: spoilerShield.value,
      preferredCategory: preferredCategory.value,
      preferredServerLabel: preferredServerLabel.value,
      preferredServersByCategory: preferredServersByCategory.value,
      updatedAt: Date.now()
    }
    window.localStorage.setItem('kuroto:player-prefs', JSON.stringify(nextPrefs))
    if (localLoggedIn.value) {
      syncAccountSnapshot({ preferences: nextPrefs })
    }
  } catch {}
}

function loadPreferences() {
  if (typeof window === 'undefined') return
  try {
    const saved = JSON.parse(window.localStorage.getItem('kuroto:player-prefs') || window.localStorage.getItem('anikage:player-prefs') || '{}')
    if (typeof saved.autoPlay === 'boolean') autoPlay.value = saved.autoPlay
    if (typeof saved.autoNext === 'boolean') autoNext.value = saved.autoNext
    if (typeof saved.preferDub === 'boolean') preferDub.value = saved.preferDub
    if (typeof saved.showComments === 'boolean') showComments.value = saved.showComments
    const skipIntroVal = saved.autoSkipIntro ?? saved.skipIntro
    if (typeof skipIntroVal === 'boolean') autoSkipIntro.value = skipIntroVal
    const skipOutroVal = saved.autoSkip ?? saved.skipOutro
    if (typeof skipOutroVal === 'boolean') autoSkip.value = skipOutroVal
    if (saved.episodeViewMode) episodeViewMode.value = saved.episodeViewMode
    if (typeof saved.spoilerShield === 'boolean') spoilerShield.value = saved.spoilerShield
    if (typeof saved.preferredCategory === 'string') preferredCategory.value = saved.preferredCategory
    if (typeof saved.preferredServerLabel === 'string') preferredServerLabel.value = saved.preferredServerLabel
    if (saved.preferredServersByCategory && typeof saved.preferredServersByCategory === 'object') {
      preferredServersByCategory.value = { ...saved.preferredServersByCategory }
    }
  } catch {}
}

const recommendations = computed(() => {
  const nodes = anime.value?.recommendations?.nodes || anime.value?.recommendations?.edges || []
  return nodes.map((entry) => {
    const media = entry.mediaRecommendation || entry.node || entry
    return {
      href: `/anime/${media.id}`,
      title: media.title?.english || media.title?.romaji || media.title?.native || 'Untitled',
      image: media.coverImage?.extraLarge || media.coverImage?.large || media.coverImage?.medium || '',
      format: media.format || 'TV',
      score: media.meanScore ? (media.meanScore / 10).toFixed(1) : media.averageScore ? (media.averageScore / 10).toFixed(1) : 'N/A'
    }
  })
})
</script>

<template>
  <main style="color: white;" class="flex-1 pt-16 pb-0 c-1fpe2v8">
    <div class="watch-page-enter mt-4 px-2 lg:px-4 xl:px-8 c-1u7mu3r">
      <template v-if="anime">
        <div class="flex flex-col gap-4 lg:flex-row lg:items-stretch c-1u7mu3r">
          <WatchDesktopSidebar
            v-if="!theaterMode"
            :anime="anime"
            :display-title="displayTitle"
            :episode-count="episodeCount"
            :categories="categories"
            :genres="genres"
            :studio-list="studioList"
            :premiered-label="premieredLabel"
            :start-date-label="startDateLabel"
            :user-rating="userRating"
            :hover-rating="hoverRating"
            :rating-preview-value="ratingPreviewValue"
            :display-avg="displayAvg"
            :display-votes="displayVotes"
            :format-rating-label="formatRatingLabel"
            @rate="rate"
            @clear="clearRating"
            @hover="hoverRating = $event"
          />

          <!-- ============ MAIN COLUMN ============ -->
          <div class="flex w-full min-w-0 flex-1 flex-col c-1u7mu3r">
            <nav aria-label="Breadcrumb" class="mb-2.5 flex min-w-0 items-center gap-1.5 px-0.5 text-[11px] font-medium tracking-wide text-zinc-500 c-1u7mu3r">
              <NuxtLink class="shrink-0 transition-colors hover:text-primary c-1u7mu3r" to="/home">Home</NuxtLink>
              <svg aria-hidden="true" class="lucide-icon lucide lucide-chevron-right size-3 shrink-0 text-zinc-600" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><path d="m9 18 6-6-6-6"></path></svg>
              <NuxtLink class="truncate text-zinc-300 transition-colors hover:text-primary c-1u7mu3r" :to="`/anime/${id}`">{{ displayTitle }}</NuxtLink>
              <svg aria-hidden="true" class="lucide-icon lucide lucide-chevron-right size-3 shrink-0 text-zinc-600" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><path d="m9 18 6-6-6-6"></path></svg>
              <span class="shrink-0 text-primary c-1u7mu3r">Episode {{ currentEpisodeNumber }}</span>
            </nav>

            <!-- Video player -->
            <div
              ref="playerBoxRef"
              class="bg-black c-1u7mu3r"
              :class="theaterRendered ? ['fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-8 transition-opacity duration-300 ease-out', theaterAnimating ? 'opacity-100' : 'opacity-0'] : 'relative aspect-video w-full overflow-hidden rounded-lg'"
            >
              <button
                v-if="theaterRendered"
                aria-label="Close Theater Mode"
                class="absolute top-4 right-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white/70 backdrop-blur-sm transition-all hover:scale-110 hover:bg-white/20 hover:text-white md:top-6 md:right-6 c-av2l7s"
                type="button"
                @click="toggleTheater"
              >
                <svg class="h-6 w-6 c-av2l7s" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M6 18L18 6M6 6l12 12" stroke-linecap="round" stroke-linejoin="round" class="c-av2l7s"></path></svg>
              </button>

              <div
                ref="theaterBoxRef"
                class="overflow-hidden bg-black c-1u7mu3r"
                :class="[theaterRendered ? ['relative rounded-2xl shadow-2xl transition-transform duration-300 ease-out', theaterAnimating ? 'scale-100' : 'scale-90'] : 'absolute inset-0 rounded-lg']"
                :style="theaterRendered ? { aspectRatio: '16 / 9', width: '100%', maxHeight: '98vh', maxWidth: 'calc(98vh * 16 / 9)' } : {}"
              >
                <div v-if="streamPending" class="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black c-1u7mu3r">
                  <div class="h-16 w-16 animate-spin rounded-full border-t-4 border-primary c-1u7mu3r"></div>
                  <p class="mt-4 text-sm text-white c-1u7mu3r">Loading player...</p>
                </div>
                <iframe
                  ref="iframeRef"
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  allowfullscreen
                  webkitallowfullscreen
                  mozallowfullscreen
                  class="h-full w-full border-0 c-1u7mu3r"
                  frameborder="0"
                  id="video-player"
                  marginheight="0"
                  marginwidth="0"
                  scrolling="no"
                  :src="activeEmbedUrl || 'about:blank'"
                  style="display: block; background: black; visibility: visible"
                  :title="`Episode ${currentEpisodeNumber} - ${displayTitle}`"
                ></iframe>
              </div>
            </div>

            <div class="mt-1.5 flex flex-col c-1u7mu3r">
              <div class="mt-1 mb-2.5 flex items-center gap-2 rounded-md bg-primary/20 border border-primary/20 px-3 py-2 text-xs opacity-90 lg:text-sm c-1u7mu3r">
                <svg class="size-4 text-primary shrink-0 c-1u7mu3r" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path class="c-1u7mu3r" d="M3 3v1.5M3 21v-6m0 0 2.77-.693a9 9 0 0 1 6.208.682l.108.054a9 9 0 0 0 6.086.71l3.114-.732a48.524 48.524 0 0 1-.005-10.499l-3.11.732a9 9 0 0 1-6.085-.711l-.108-.054a9 9 0 0 0-6.208-.682L3 4.5M3 15V4.5" stroke-linecap="round" stroke-linejoin="round"></path></svg>
                <p class="c-1u7mu3r">Built-in free servers active. If playback stalls, switch categories or servers below.</p>
              </div>

              <div class="flex w-full flex-row items-center justify-between c-1u7mu3r">
                <div class="bg-card-background relative flex items-center justify-center gap-2 overflow-hidden rounded-md px-2.5 py-1 sm:px-3 sm:py-1 c-1u7mu3r">
                  <div class="absolute bottom-0 left-0 h-[2px] w-full bg-gradient-to-r from-transparent via-primary/60 to-transparent c-1u7mu3r"></div>
                  <div class="relative flex h-1.5 w-1.5 items-center justify-center c-1u7mu3r">
                    <span class="absolute inline-flex h-full w-full animate-ping bg-primary opacity-60 c-1u7mu3r"></span>
                    <span class="relative inline-flex h-1 w-1 bg-primary c-1u7mu3r"></span>
                  </div>
                  <div class="flex items-baseline font-mono tracking-wider c-1u7mu3r">
                    <span class="text-[11px] font-bold text-primary uppercase tracking-wide sm:text-xs c-1u7mu3r" style="text-shadow: 0 0 5px color-mix(in oklch, var(--primary) 30%, transparent)">Watching</span>
                  </div>
                </div>

                <div class="watch-controls-enter flex flex-row flex-wrap items-center justify-end gap-1 sm:gap-1.5 md:gap-2 xl:flex-nowrap xl:gap-1.5 2xl:gap-3 c-1u7mu3r">
                  <div class="group relative hidden xl:block c-1u7mu3r">
                    <button aria-label="Theater Mode" class="bg-card-background flex items-center justify-center gap-1 rounded-md px-2 py-1 transition-colors sm:px-2.5 xl:px-2.5 2xl:px-3 hover:bg-card-background/80 c-1u7mu3r" :class="{ 'text-primary': theaterMode }" type="button" @click="toggleTheater">
                      <svg class="sm:h-4 sm:w-4 c-1u7mu3r" fill="currentColor" height="14" viewBox="0 -960 960 960" width="14" xmlns="http://www.w3.org/2000/svg"><path class="c-1u7mu3r" d="M560-280h200v-200h-80v120H560v80ZM200-480h80v-120h120v-80H200v200Zm-40 320q-33 0-56.5-23.5T80-240v-480q0-33 23.5-56.5T160-800h640q33 0 56.5 23.5T880-720v480q0 33-23.5 56.5T800-160H160Zm0-80h640v-480H160v480Zm0 0v-480 480Z"></path></svg>
                      <span class="hidden text-[11px] leading-none font-semibold tracking-tight uppercase 2xl:inline 2xl:text-[0.75rem] c-1u7mu3r">Theater</span>
                    </button>
                    <div class="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 hidden -translate-x-1/2 transform rounded-lg border border-zinc-700 bg-black px-3 py-2 text-sm whitespace-nowrap text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100 sm:block c-1u7mu3r">
                      {{ theaterMode ? 'Disable Theater Mode' : 'Enable Theater Mode' }}
                      <div class="absolute top-full left-1/2 h-0 w-0 -translate-x-1/2 transform border-t-4 border-r-4 border-l-4 border-transparent border-t-zinc-700 c-1u7mu3r"></div>
                    </div>
                  </div>

                  <div class="group relative hidden xl:block c-av2l7s">
                    <button aria-label="Keyboard Shortcuts" class="bg-card-background hover:bg-card-background/80 flex items-center justify-center gap-1 rounded-md px-2 py-1 transition-colors sm:px-2.5 xl:px-2.5 2xl:px-3 c-av2l7s" type="button">
                      <svg aria-hidden="true" class="lucide-icon lucide lucide-keyboard h-3.5 w-3.5 sm:size-4 c-av2l7s" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><path d="M10 8h.01"></path><path d="M12 12h.01"></path><path d="M14 8h.01"></path><path d="M16 12h.01"></path><path d="M18 8h.01"></path><path d="M6 8h.01"></path><path d="M7 16h10"></path><path d="M8 12h.01"></path><rect width="20" height="16" x="2" y="4" rx="2"></rect></svg>
                      <span class="hidden text-[11px] leading-none font-semibold tracking-tight uppercase 2xl:inline 2xl:text-[0.75rem] c-av2l7s">Keys</span>
                    </button>
                    <div class="pointer-events-none absolute right-0 bottom-full z-50 mb-2 rounded-lg border border-zinc-700 bg-black p-4 text-left opacity-0 transition-opacity duration-200 group-focus-within:opacity-100 group-hover:opacity-100 c-av2l7s">
                      <p class="mb-2 text-[10px] font-semibold tracking-wider text-zinc-500 uppercase c-av2l7s">Keyboard Shortcuts</p>
                      <div class="text-xs whitespace-nowrap text-zinc-300 c-av2l7s" style="display:grid; grid-template-columns:auto 1fr; column-gap:1rem; row-gap:8px; align-items:center;">
                        <span class="c-av2l7s" style="display:flex; align-items:center; gap:4px;"><kbd class="kbd-chip c-av2l7s">Space</kbd><kbd class="kbd-chip c-av2l7s">K</kbd></span><span class="c-av2l7s">Play / Pause</span>
                        <span class="c-av2l7s" style="display:flex; align-items:center; gap:4px;"><kbd class="kbd-chip c-av2l7s">←</kbd><kbd class="kbd-chip c-av2l7s">→</kbd></span><span class="c-av2l7s">Seek 5s</span>
                        <span class="c-av2l7s" style="display:flex; align-items:center; gap:4px;"><kbd class="kbd-chip c-av2l7s">J</kbd><kbd class="kbd-chip c-av2l7s">L</kbd></span><span class="c-av2l7s">Seek 10s</span>
                        <span class="c-av2l7s" style="display:flex; align-items:center; gap:4px;"><kbd class="kbd-chip c-av2l7s">0</kbd>–<kbd class="kbd-chip c-av2l7s">9</kbd></span><span class="c-av2l7s">Jump to 0–90%</span>
                        <span class="c-av2l7s" style="display:flex; align-items:center; gap:4px;"><kbd class="kbd-chip c-av2l7s">F</kbd></span><span class="c-av2l7s">Fullscreen</span>
                        <span class="c-av2l7s" style="display:flex; align-items:center; gap:4px;"><kbd class="kbd-chip c-av2l7s">T</kbd></span><span class="c-av2l7s">Theater mode</span>
                        <span class="c-av2l7s" style="display:flex; align-items:center; gap:4px;"><kbd class="kbd-chip c-av2l7s">N</kbd><kbd class="kbd-chip c-av2l7s">P</kbd></span><span class="c-av2l7s">Next / Previous episode</span>
                      </div>
                      <p class="mt-4 max-w-[230px] text-[10px] leading-snug whitespace-normal text-zinc-500 c-av2l7s">Shortcuts pause after clicking inside the player — click anywhere on the page to get them back.</p>
                      <div class="absolute top-full right-4 h-0 w-0 border-t-4 border-r-4 border-l-4 border-transparent border-t-zinc-700 c-av2l7s"></div>
                    </div>
                  </div>

                  <div class="group relative c-1u7mu3r">
                    <button aria-label="Auto Play" class="bg-card-background flex items-center justify-center gap-1 rounded-md px-2 py-1 transition-colors sm:px-2.5 xl:px-2.5 2xl:px-3 hover:bg-card-background/80 c-1u7mu3r" :class="{ 'text-primary': autoPlay }" type="button" @click="toggleAutoPlay">
                      <svg class="h-3.5 w-3.5 sm:size-4 c-1u7mu3r" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path class="c-1u7mu3r" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.348a1.125 1.125 0 0 1 0 1.971l-11.54 6.347a1.125 1.125 0 0 1-1.667-.985V5.653z" stroke-linecap="round" stroke-linejoin="round"></path></svg>
                      <span class="hidden text-[11px] leading-none font-semibold tracking-tight uppercase 2xl:inline 2xl:text-[0.75rem] c-1u7mu3r">Auto Play</span>
                    </button>
                    <div class="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 hidden -translate-x-1/2 transform rounded-lg border border-zinc-700 bg-black px-3 py-2 text-sm whitespace-nowrap text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100 sm:block c-1u7mu3r">
                      {{ autoPlay ? 'Disable Auto Play' : 'Enable Auto Play' }}
                      <div class="absolute top-full left-1/2 h-0 w-0 -translate-x-1/2 transform border-t-4 border-r-4 border-l-4 border-transparent border-t-zinc-700 c-1u7mu3r"></div>
                    </div>
                  </div>

                  <div class="group relative c-1u7mu3r">
                    <button aria-label="Auto Next" class="bg-card-background flex items-center justify-center gap-1 rounded-md px-2 py-1 transition-colors sm:px-2.5 xl:px-2.5 2xl:px-3 c-1u7mu3r" :class="autoNext ? 'text-primary' : 'hover:bg-card-background/80'" type="button" @click="toggleAutoNext">
                      <svg class="h-3.5 w-3.5 sm:size-4 c-1u7mu3r" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path class="c-1u7mu3r" d="M3 5v14l12-7L3 5zM21 5v14" stroke-linecap="round" stroke-linejoin="round"></path></svg>
                      <span class="hidden text-[11px] leading-none font-semibold tracking-tight uppercase 2xl:inline 2xl:text-[0.75rem] c-1u7mu3r">Auto Next</span>
                    </button>
                    <div class="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 hidden -translate-x-1/2 transform rounded-lg border border-zinc-700 bg-black px-3 py-2 text-sm whitespace-nowrap text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100 sm:block c-1u7mu3r">
                      {{ autoNext ? 'Disable Auto Next' : 'Enable Auto Next' }}
                      <div class="absolute top-full left-1/2 h-0 w-0 -translate-x-1/2 transform border-t-4 border-r-4 border-l-4 border-transparent border-t-zinc-700 c-1u7mu3r"></div>
                    </div>
                  </div>

                  <div class="group relative c-1u7mu3r">
                    <button aria-label="Auto Skip Intro" class="bg-card-background flex items-center justify-center gap-1 rounded-md px-2 py-1 transition-colors sm:px-2.5 xl:px-2.5 2xl:px-3 hover:bg-card-background/80 c-1u7mu3r" :class="{ 'text-primary': autoSkipIntro }" type="button" @click="toggleAutoSkipIntro">
                      <svg class="h-3.5 w-3.5 sm:size-4 c-1u7mu3r" fill="currentColor" height="24" viewBox="0 -960 960 960" width="24" xmlns="http://www.w3.org/2000/svg" transform="scale(-1, 1)"><path class="c-1u7mu3r" d="M760-120 480-400l-94 94q8 15 11 32t3 34q0 66-47 113T240-80q-66 0-113-47T80-240q0-66 47-113t113-47q17 0 34 3t32 11l94-94-94-94q-15 8-32 11t-34 3q-66 0-113-47T80-720q0-66 47-113t113-47q66 0 113 47t47 113q0 17-3 34t-11 32l494 494v40H760ZM600-520l-80-80 240-240h120v40L600-520ZM240-640q33 0 56.5-23.5T320-720q0-33-23.5-56.5T240-800q-33 0-56.5 23.5T160-720q0 33 23.5 56.5T240-640Zm240 180q8 0 14-6t6-14q0-8-6-14t-14-6q-8 0-14 6t-6 14q0 8 6 14t14 6ZM240-160q33 0 56.5-23.5T320-240q0-33-23.5-56.5T240-320q-33 0-56.5 23.5T160-240q0 33 23.5 56.5T240-160Z"></path></svg>
                      <span class="hidden text-[11px] leading-none font-semibold tracking-tight uppercase 2xl:inline 2xl:text-[0.75rem] c-1u7mu3r">Skip Intro</span>
                    </button>
                    <div class="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 hidden -translate-x-1/2 transform rounded-lg border border-zinc-700 bg-black px-3 py-2 text-sm whitespace-nowrap text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100 sm:block c-1u7mu3r">
                      {{ autoSkipIntro ? 'Disable Auto Skip Intro' : 'Enable Auto Skip Intro' }}
                      <div class="absolute top-full left-1/2 h-0 w-0 -translate-x-1/2 transform border-t-4 border-r-4 border-l-4 border-transparent border-t-zinc-700 c-1u7mu3r"></div>
                    </div>
                  </div>

                  <div class="group relative c-1u7mu3r">
                    <button aria-label="Auto Skip Outro" class="bg-card-background flex items-center justify-center gap-1 rounded-md px-2 py-1 transition-colors sm:px-2.5 xl:px-2.5 2xl:px-3 hover:bg-card-background/80 c-1u7mu3r" :class="{ 'text-primary': autoSkip }" type="button" @click="toggleAutoSkip">
                      <svg class="h-3.5 w-3.5 sm:size-4 c-1u7mu3r" fill="currentColor" height="24" viewBox="0 -960 960 960" width="24" xmlns="http://www.w3.org/2000/svg"><path class="c-1u7mu3r" d="M760-120 480-400l-94 94q8 15 11 32t3 34q0 66-47 113T240-80q-66 0-113-47T80-240q0-66 47-113t113-47q17 0 34 3t32 11l94-94-94-94q-15 8-32 11t-34 3q-66 0-113-47T80-720q0-66 47-113t113-47q66 0 113 47t47 113q0 17-3 34t-11 32l494 494v40H760ZM600-520l-80-80 240-240h120v40L600-520ZM240-640q33 0 56.5-23.5T320-720q0-33-23.5-56.5T240-800q-33 0-56.5 23.5T160-720q0 33 23.5 56.5T240-640Zm240 180q8 0 14-6t6-14q0-8-6-14t-14-6q-8 0-14 6t-6 14q0 8 6 14t14 6ZM240-160q33 0 56.5-23.5T320-240q0-33-23.5-56.5T240-320q-33 0-56.5 23.5T160-240q0 33 23.5 56.5T240-160Z"></path></svg>
                      <span class="hidden text-[11px] leading-none font-semibold tracking-tight uppercase 2xl:inline 2xl:text-[0.75rem] c-1u7mu3r">Skip Outro</span>
                    </button>
                    <div class="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 hidden -translate-x-1/2 transform rounded-lg border border-zinc-700 bg-black px-3 py-2 text-sm whitespace-nowrap text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100 sm:block c-1u7mu3r">
                      {{ autoSkip ? 'Disable Auto Skip Outro' : 'Enable Auto Skip Outro' }}
                      <div class="absolute top-full left-1/2 h-0 w-0 -translate-x-1/2 transform border-t-4 border-r-4 border-l-4 border-transparent border-t-zinc-700 c-1u7mu3r"></div>
                    </div>
                  </div>

                  <WatchlistDropdown v-if="anime" :media="anime" variant="minimal" class="c-1u7mu3r" />
                </div>
              </div>

              <div class="my-3 border-t border-solid border-gray-300/10 c-1u7mu3r"></div>

              <!-- Watch info + server switcher -->
              <div class="watch-servers-enter flex h-full flex-col items-start gap-3 rounded-lg xl:flex-row xl:items-stretch xl:gap-2 c-1u7mu3r">
                <div class="bg-card-background hidden h-full w-full flex-col items-center justify-center rounded-lg p-4 xl:flex xl:w-2/6 c-1u7mu3r">
                  <span class="text-xs text-zinc-400 xl:text-sm c-1u7mu3r">You are Watching</span>
                  <span class="mt-0.5 text-sm font-medium md:text-white c-1u7mu3r">Episode {{ currentEpisodeNumber }}</span>
                  <span class="mt-1 flex flex-col items-center justify-center text-center text-xs !leading-tight text-zinc-500 xl:text-sm c-1u7mu3r">If current server doesn't work please try other servers beside.</span>
                </div>

                <div class="w-full flex-1 c-1u7mu3r">
                  <div v-if="streamPending" class="bg-card-background flex w-full flex-col gap-3 rounded-lg px-4 py-3 sm:px-5 sm:py-4 c-1u7mu3r">
                    <div class="flex w-full flex-col gap-1.5 c-1u7mu3r">
                      <div class="h-3 w-16 animate-pulse rounded bg-white/10 c-1u7mu3r"></div>
                      <div class="flex gap-2 c-1u7mu3r">
                        <div class="h-7 w-16 animate-pulse rounded-md bg-white/10 c-1u7mu3r"></div>
                        <div class="h-7 w-16 animate-pulse rounded-md bg-white/10 c-1u7mu3r"></div>
                        <div class="h-7 w-16 animate-pulse rounded-md bg-white/10 c-1u7mu3r"></div>
                      </div>
                    </div>
                  </div>
                  <div v-else-if="displayCategories.length" class="bg-card-background flex h-full w-full flex-col justify-center gap-2.5 rounded-lg px-4 py-3 sm:px-5 sm:py-4 c-1u7mu3r">
                    <div class="flex flex-col items-center gap-1 pb-0.5 text-center xl:hidden c-1u7mu3r">
                      <span class="text-sm font-bold text-white c-1u7mu3r">You are watching <span class="text-primary c-1u7mu3r">Episode {{ currentEpisodeNumber }}</span></span>
                      <span class="text-center text-[11px] leading-relaxed text-zinc-500 c-1u7mu3r">If the current server is not working, please try switching to other servers.</span>
                    </div>

                    <div class="flex w-full flex-row items-center gap-3 c-1u7mu3r">
                      <span class="flex w-[70px] flex-shrink-0 flex-row items-center gap-1.5 text-xs font-bold tracking-wider text-zinc-400 c-1u7mu3r">
                        <svg viewBox="0 0 32 32" class="h-4 w-4 c-1u7mu3r" fill="none" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M4.6661 6.66699C4.29791 6.66699 3.99943 6.96547 3.99943 7.33366V24.667C3.99943 25.0352 4.29791 25.3337 4.6661 25.3337H27.3328C27.701 25.3337 27.9994 25.0352 27.9994 24.667V7.33366C27.9994 6.96547 27.701 6.66699 27.3328 6.66699H4.6661ZM8.66667 21.3333C8.29848 21.3333 8 21.0349 8 20.6667V11.3333C8 10.9651 8.29848 10.6667 8.66667 10.6667H14C14.3682 10.6667 14.6667 10.9651 14.6667 11.3333V12.6667C14.6667 13.0349 14.3682 13.3333 14 13.3333H10.8C10.7264 13.3333 10.6667 13.393 10.6667 13.4667V18.5333C10.6667 18.607 10.7264 18.6667 10.8 18.6667H14C14.3682 18.6667 14.6667 18.9651 14.6667 19.3333V20.6667C14.6667 21.0349 14.3682 21.3333 14 21.3333H8.66667ZM18 21.3333C17.6318 21.3333 17.3333 21.0349 17.3333 20.6667V11.3333C17.3333 10.9651 17.6318 10.6667 18 10.6667H23.3333C23.7015 10.6667 24 10.9651 24 11.3333V12.6667C24 13.0349 23.7015 13.3333 23.3333 13.3333H20.1333C20.0597 13.3333 20 13.393 20 13.4667V18.5333C20 18.607 20.0597 18.6667 20.1333 18.6667H23.3333C23.7015 18.6667 24 18.9651 24 19.3333V20.6667C24 21.0349 23.7015 21.3333 23.3333 21.3333H18Z" fill="currentColor" class="c-1u7mu3r"></path></svg>
                        Category:
                      </span>
                      <div class="flex flex-1 flex-wrap items-center gap-2 c-1u7mu3r">
                        <button
                          v-for="category in displayCategories"
                          :key="`cat-tab-${category}`"
                          type="button"
                          :aria-label="`Switch to ${categoryLabel(category)} servers`"
                          class="server-btn-enhanced cursor-pointer rounded-md border px-5 py-1.5 text-xs font-semibold tracking-wide whitespace-nowrap transition-all duration-200 c-1u7mu3r"
                          :class="activeCategory === category ? 'border-primary/50 bg-primary text-white shadow-md' : 'border-white/5 bg-white/[0.06] text-zinc-400 hover:bg-white/10 hover:text-white'"
                          @click="selectServer(category, activeServerIndexByCategory[category] || 0)"
                        >
                          {{ categoryLabel(category) }}
                        </button>
                      </div>
                    </div>

                    <div v-if="categoryServerLabels(activeCategory).length" class="flex w-full flex-row items-center gap-3 c-1u7mu3r">
                      <span class="flex w-[70px] flex-shrink-0 flex-row items-center gap-1.5 text-xs font-bold tracking-wider text-zinc-400 c-1u7mu3r">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 c-1u7mu3r" viewBox="0 0 24 24"><path fill="currentColor" d="M12 2a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3m7 9c0 3.53-2.61 6.44-6 6.93V21h-2v-3.07c-3.39-.49-6-3.4-6-6.93h2a5 5 0 0 0 5 5a5 5 0 0 0 5-5z" class="c-1u7mu3r"></path></svg>
                        {{ categoryLabel(activeCategory) }}:
                      </span>
                      <div class="flex flex-1 flex-wrap items-center gap-2 c-1u7mu3r">
                        <button
                          v-for="(label, idx) in categoryServerLabels(activeCategory)"
                          :key="`${activeCategory}-${idx}`"
                          type="button"
                          :aria-label="`Switch to ${label} server`"
                          class="server-btn-enhanced cursor-pointer rounded-md border px-5 py-1.5 text-xs font-semibold tracking-wide whitespace-nowrap transition-all duration-200 c-1u7mu3r"
                          :class="(activeServerIndexByCategory[activeCategory] || 0) === idx ? 'border-primary/50 bg-primary text-white shadow-md' : 'border-white/5 bg-white/[0.06] text-zinc-400 hover:bg-white/10 hover:text-white'"
                          @click="selectServer(activeCategory, idx)"
                        >
                          {{ label }}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Next-episode countdown -->
              <div v-if="nextEpisodeAiringAtMs" class="watch-servers-enter flex w-full flex-col rounded-xl px-5 py-4 c-a8yjwc" style="background: color-mix(in oklch, var(--primary) 10%, black)">
                <div class="flex w-full flex-col items-center justify-between gap-3 sm:flex-row sm:gap-4 c-a8yjwc">
                  <div class="flex flex-col items-center gap-1 text-center sm:flex-row sm:gap-2.5 sm:text-left c-1u7mu3r">
                    <svg aria-hidden="true" class="lucide-icon lucide lucide-calendar-clock hidden h-5 w-5 flex-shrink-0 text-primary sm:block" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><path d="M16 14v2.2l1.6 1"></path><path d="M16 2v4"></path><path d="M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5"></path><path d="M3 10h5"></path><path d="M8 2v4"></path><circle cx="16" cy="16" r="6"></circle></svg>
                    <div class="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-1.5 c-a8yjwc">
                      <span class="text-xs font-medium text-zinc-400 sm:text-sm c-a8yjwc">The next episode is expected to be released on</span>
                      <span class="text-sm font-bold tracking-wide text-white c-a8yjwc">{{ nextEpisodeDateLabel }}</span>
                    </div>
                  </div>
                  <span class="text-center text-[13px] font-medium text-primary sm:text-right sm:text-sm c-a8yjwc">{{ nextEpisodeCountdownLabel }}</span>
                </div>
              </div>

              <!-- Mobile: related seasons/entries strip -->
              <div ref="mobileSeasonsRef" class="mt-0.5 scroll-mt-4 lg:hidden c-1u7mu3r" v-if="relationEdges.length">
                <div class="mb-3 flex items-center justify-between c-1u7mu3r">
                  <h3 class="text-[10px] font-bold tracking-[0.22em] text-zinc-500 uppercase c-1u7mu3r">Watch more seasons of this anime</h3>
                  <span class="text-[9px] font-semibold text-zinc-500 c-1u7mu3r">{{ relationEdges.length }} ENTRIES</span>
                </div>
                <div class="flex flex-wrap gap-2.5 c-1u7mu3r">
                  <NuxtLink
                    v-for="edge in visibleMobileSeasons"
                    :key="`mobile-${edge.node.id}`"
                    class="group relative flex h-[75px] w-[calc(50%-5px)] items-center justify-center overflow-hidden rounded-[10px] transition-all duration-300 hover:scale-[1.02] focus:z-10 focus:scale-[1.02] focus:ring-2 focus:ring-primary focus:outline-none border border-zinc-800 c-1u7mu3r"
                    :to="`/anime/${edge.node.id}/1`"
                  >
                    <div class="absolute inset-0 z-0 c-1u7mu3r">
                      <img :alt="edge.node.title.english || edge.node.title.romaji" class="h-full w-full object-cover blur-[2px] brightness-[0.45] transition-all duration-300 group-hover:brightness-[0.55] c-1u7mu3r" loading="lazy" referrerpolicy="no-referrer" :src="edge.node.coverImage?.large" />
                    </div>
                    <div class="pointer-events-none absolute inset-0 z-10 opacity-40 transition-opacity duration-300 group-hover:opacity-50 c-1u7mu3r" style="background-image: radial-gradient(circle, #ffffff33 1.2px, transparent 1.2px); background-size: 6px 6px"></div>
                    <div class="pointer-events-none relative z-20 w-full max-w-full overflow-hidden px-2.5 text-center c-1u7mu3r">
                      <span class="block truncate text-[8px] font-bold tracking-widest text-primary drop-shadow-lg c-1u7mu3r" style="text-shadow: 0 1px 3px rgba(0, 0, 0, 0.9)">{{ edge.node.format }}</span>
                      <h4 class="mt-0.5 line-clamp-1 text-[10px] font-semibold tracking-wide text-zinc-100 drop-shadow-lg transition-colors duration-300 group-hover:text-white c-1u7mu3r" style="text-shadow: 0 1px 3px rgba(0, 0, 0, 0.8)">{{ edge.node.title.english || edge.node.title.romaji }}</h4>
                      <div class="mt-0.5 flex items-center justify-center gap-1 text-[8px] font-medium text-zinc-400 c-1u7mu3r" style="text-shadow: 0 1px 2px rgba(0, 0, 0, 0.9)">
                        <span class="c-1u7mu3r">{{ edge.node.format }}</span><span class="c-1u7mu3r">•</span><span class="c-1u7mu3r">{{ relationLabel(edge.relationType) }}</span>
                      </div>
                    </div>
                  </NuxtLink>
                </div>
                <button v-if="showMobileSeasonsToggle" type="button" class="mt-3 w-full rounded-lg border border-zinc-800/80 bg-zinc-900/30 py-2.5 text-xs font-semibold tracking-wide text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white c-1u7mu3r" @click="toggleMobileSeasons">
                  {{ showAllMobileSeasons ? 'Show Less' : `Show ${hiddenMobileSeasonsCount} More` }}
                </button>
              </div>
            </div>
          </div>

          <WatchEpisodePanel
            :episode-count="episodeCount"
            :active-range-label="activeRangeLabel"
            :range-groups="rangeGroups"
            :active-range-index="activeRangeIndex"
            :range-show-all="rangeShowAll"
            :filtered-episodes="filteredEpisodes"
            :episodes-pending="episodesPending"
            v-model:episode-search="episodeSearch"
            :episode-view-mode="episodeViewMode"
            :spoiler-shield="spoilerShield"
            :current-episode-number="currentEpisodeNumber"
            :has-filler-episodes="hasFillerEpisodes"
            :has-recap-episodes="hasRecapEpisodes"
            :ep-num="epNum"
            :is-spoiler="isSpoiler"
            :episode-audio-label="episodeAudioLabel"
            :episode-has-sub="episodeHasSub"
            :episode-has-dub="episodeHasDub"
            :episode-thumbnail="episodeThumbnail"
            :is-episode-watched="isEpisodeWatched"
            :format-air-date="formatAirDate"
            :episode-href="episodeHref"
            @select-range="selectRange"
            @select-all-range="selectAllRange"
            @toggle-view-mode="toggleViewMode"
            @toggle-spoiler-shield="toggleSpoilerShield"
            @clear-search="clearEpisodeSearch"
            @select-episode="goToEpisode"
          />

          <WatchMobileAbout
            :anime-id="id"
            :anime="anime"
            :display-title="displayTitle"
            :episode-count="episodeCount"
            :categories="categories"
            :genres="genres"
            :studio-list="studioList"
            :user-rating="userRating"
            :hover-rating="hoverRating"
            :rating-preview-value="ratingPreviewValue"
            :display-avg="displayAvg"
            :display-votes="displayVotes"
            :format-rating-label="formatRatingLabel"
            @rate="rate"
            @clear="clearRating"
            @hover="hoverRating = $event"
          />
        </div>

        <div class="my-5 border-t border-solid border-gray-300/10 c-1u7mu3r"></div>

        <WatchBottomSection
          :show-comments="showComments"
          :visible-related="visibleRelated"
          :show-all-related="showAllRelated"
          :hidden-related-count="hiddenRelatedCount"
          :recommendations="recommendations"
          :relation-label="relationLabel"
          @show-comments="enableComments"
          @show-all-related="showAllRelated = true"
        />
      </template>

      <div v-else-if="error" class="flex min-h-[300px] w-full items-center justify-center text-sm text-red-400 c-1u7mu3r">Failed to load anime.</div>
    </div>
  </main>
</template>
