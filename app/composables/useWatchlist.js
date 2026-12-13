const LOCAL_WATCHLIST_KEY = 'kuroto:guest-watchlist'

const hydrateMedia = (media) => {
  if (!media) return {}
  const title = media.title?.english || media.title?.userPreferred || media.title?.romaji || media.title || 'Untitled'
  const cover = media.cover || media.coverImage?.large || media.coverImage?.extraLarge || ''
  return {
    id: media.id,
    href: media.href || `/anime/${media.id}`,
    title,
    cover,
    ageRating: media.ageRating || '',
    format: media.format || '',
    totalEpisodes: media.episodes ?? media.totalEpisodes,
    nextAiringEpisode: media.nextAiringEpisode,
    status: media.status,
    ...media,
  }
}

const fromAniListStatus = (s) => {
  if (!s) return null
  const map = {
    'CURRENT': 'watching',
    'PLANNING': 'planning',
    'COMPLETED': 'completed',
    'PAUSED': 'paused',
    'DROPPED': 'dropped',
  }
  return map[String(s).toUpperCase()] || String(s).toLowerCase()
}

const loadGuestWatchlist = () => {
  if (typeof window === 'undefined') return {}
  try {
    const raw = window.localStorage.getItem(LOCAL_WATCHLIST_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

const saveGuestWatchlist = (map) => {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(LOCAL_WATCHLIST_KEY, JSON.stringify(map))
  } catch {}
}

/**
 * Centralised watchlist store.
 * Syncs with AniList when AniList-connected, and persists to localStorage + Kuroto Vercel account when signed in locally.
 */
export const useWatchlist = () => {
  const { anilistConnected, localLoggedIn, syncAccountSnapshot, showAuthModal } = useAuth()
  const entries = useState('watchlist_entries', () => ({}))
  const isUpdating = ref(false)
  const error = ref(null)

  const signInAnilist = () => {
    showAuthModal.value = true
  }

  const hydrateRemote = async () => {
    if (!anilistConnected.value) {
      entries.value = loadGuestWatchlist()
      return entries.value
    }
    try {
      const remoteEntries = await useAniListClient().fetchWatchlist()
      const map = {}
      remoteEntries.forEach(item => {
        map[String(item.id)] = {
          id: item.id,
          listEntryId: item.listEntryId,
          title: item.title,
          cover: item.cover,
          status: fromAniListStatus(item.listStatus),
          watchlistStatus: fromAniListStatus(item.listStatus),
          score: item.score,
          progress: item.progress,
          updatedAt: item.updatedAt,
        }
      })
      entries.value = map
    } catch (e) {
      console.warn('[watchlist] fetch error', e)
      error.value = e.message || 'Failed to load watchlist'
    }
    return entries.value
  }

  const statusFor = (mediaOrId) => {
    const id = typeof mediaOrId === 'object' ? mediaOrId.id : mediaOrId
    if (!Object.keys(entries.value).length && import.meta.client && !anilistConnected.value) {
      const guest = loadGuestWatchlist()
      if (Object.keys(guest).length) entries.value = guest
    }
    return entries.value[String(id)]?.watchlistStatus || null
  }

  const setWatchlistStatus = async (media, status) => {
    if (!media) return
    const key = String(media.id)
    const previous = entries.value[key]
    const nextStatus = status ? String(status).toLowerCase() : null

    if (nextStatus) {
      entries.value = {
        ...entries.value,
        [key]: {
          ...previous,
          ...hydrateMedia(media),
          watchlistStatus: nextStatus,
          status: nextStatus,
          updatedAt: Math.floor(Date.now() / 1000)
        }
      }
    } else if (previous) {
      const { [key]: _, ...rest } = entries.value
      entries.value = rest
    }

    if (!anilistConnected.value) {
      saveGuestWatchlist(entries.value)
      if (localLoggedIn.value) {
        syncAccountSnapshot({ watchlist: entries.value }, true)
      }
      return
    }

    isUpdating.value = true
    error.value = null
    try {
      if (nextStatus) {
        const newEntryId = await useAniListClient().addToList(media.id, nextStatus)
        if (newEntryId) {
          entries.value = {
            ...entries.value,
            [key]: { ...entries.value[key], listEntryId: newEntryId }
          }
        }
      } else if (previous?.listEntryId) {
        await useAniListClient().removeFromList(previous.listEntryId)
      }
    } catch (e) {
      if (previous) {
        entries.value = { ...entries.value, [key]: previous }
      } else {
        const { [key]: _, ...rest } = entries.value
        entries.value = rest
      }
      error.value = e.message || 'Failed to update watchlist'
      throw e
    } finally {
      isUpdating.value = false
    }
  }

  const removeFromWatchlist = async (media) => {
    await setWatchlistStatus(media, null)
  }

  return {
    entries,
    isUpdating,
    error,
    statusFor,
    hydrateRemote,
    setWatchlistStatus,
    removeFromWatchlist,
    hydrateMedia,
    signInAnilist,
  }
}
