import { useAuth } from '~/composables/useAuth'
import { useAniListClient } from '~/composables/useAniListClient'

export function useProgressSync() {
  const LOCAL_STORAGE_KEY = 'kuroto:local-progress'
  const PREFS_KEY = 'kuroto:player-prefs'

  const getLocalData = () => {
    if (typeof window === 'undefined') return {}
    try {
      const data = window.localStorage.getItem(LOCAL_STORAGE_KEY) || window.localStorage.getItem('anikage:local-progress')
      return data ? JSON.parse(data) : {}
    } catch {
      return {}
    }
  }

  const setLocalData = (data) => {
    if (typeof window === 'undefined') return
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data))
  }

  const getSyncThreshold = () => {
    if (typeof window === 'undefined') return 80
    try {
      const prefs = JSON.parse(window.localStorage.getItem(PREFS_KEY) || window.localStorage.getItem('anikage:player-prefs') || '{}')
      return typeof prefs.syncThreshold === 'number' ? prefs.syncThreshold : 80
    } catch {
      return 80
    }
  }

  const saveProgress = async ({ type, id, progress, currentEpisode, time, duration, status, extraData = {} }) => {
    if (!id) return

    const { anilistConnected, localLoggedIn, syncAccountSnapshot } = useAuth()
    const stringId = type === 'manga' ? `manga:${id}` : String(id)

    const currentData = getLocalData()
    const existing = currentData[stringId] || {}

    const currentProgress = existing.progress ?? 0
    const newProgress = progress ?? currentProgress
    const finalProgress = newProgress > currentProgress ? newProgress : currentProgress

    currentData[stringId] = {
      ...existing,
      id: isNaN(id) ? id : Number(id),
      type,
      manga: type === 'manga',
      progress: finalProgress,
      ch: type === 'manga' ? (currentEpisode ?? finalProgress) : existing.ch,
      pgno: type === 'manga' ? (extraData.pgno ?? existing.pgno ?? 1) : existing.pgno,
      currentEpisode: currentEpisode ?? existing.currentEpisode ?? finalProgress + 1,
      time: time ?? existing.time,
      status: status ?? existing.status,
      updatedAt: Date.now(),
      extraData: { ...existing.extraData, ...extraData }
    }
    setLocalData(currentData)

    if (localLoggedIn.value) {
      syncAccountSnapshot({ progress: currentData })
    }

    if (type === 'anime' && anilistConnected.value) {
      const threshold = getSyncThreshold()
      let shouldSync = !!status
      const anilistProgress = currentEpisode ?? finalProgress

      if (!shouldSync && duration && time) {
        const watchedPercent = (time / duration) * 100
        shouldSync = watchedPercent >= threshold

        if (shouldSync && typeof window !== 'undefined') {
          const dedupKey = `kuroto:synced-ep:${id}`
          const alreadySynced = window.sessionStorage?.getItem(dedupKey)
          if (alreadySynced === String(anilistProgress)) {
            shouldSync = false
          } else {
            window.sessionStorage?.setItem(dedupKey, String(anilistProgress))
          }
        }
      } else if (!shouldSync && !duration) {
        shouldSync = anilistProgress > currentProgress
      }

      if (shouldSync && id && !isNaN(Number(id))) {
        try {
          await useAniListClient().saveProgress({ mediaId: Number(id), progress: anilistProgress, status })
        } catch (err) {
          console.error('Failed to sync progress to AniList:', err)
        }
      }
    }
  }

  const pauseProgress = async ({ type, id }) => {
    if (!id) return

    const { anilistConnected, localLoggedIn, syncAccountSnapshot } = useAuth()
    const stringId = type === 'manga' ? `manga:${id}` : String(id)

    const currentData = getLocalData()
    if (currentData[stringId]) {
      currentData[stringId].status = 'Paused'
      currentData[stringId].updatedAt = Date.now()
      setLocalData(currentData)
      if (localLoggedIn.value) syncAccountSnapshot({ progress: currentData }, true)
    }

    if (type === 'anime' && anilistConnected.value && id && !isNaN(Number(id))) {
      try {
        await useAniListClient().setStatus({ mediaId: Number(id), status: 'Paused' })
      } catch (err) {
        console.error('Failed to pause on AniList:', err)
      }
    }
  }

  const removeProgress = async ({ type, id }) => {
    if (!id) return

    const { anilistConnected, localLoggedIn, syncAccountSnapshot } = useAuth()
    const stringId = type === 'manga' ? `manga:${id}` : String(id)

    const currentData = getLocalData()
    if (currentData[stringId]) {
      delete currentData[stringId]
      setLocalData(currentData)
      if (localLoggedIn.value) syncAccountSnapshot({ progress: currentData }, true)
    }

    if (type === 'anime' && anilistConnected.value && id && !isNaN(Number(id))) {
      try {
        await useAniListClient().deleteProgress({ mediaId: Number(id) })
      } catch (err) {
        console.error('Failed to delete progress from AniList:', err)
      }
    }
  }

  return {
    getLocalData,
    saveProgress,
    pauseProgress,
    removeProgress
  }
}
