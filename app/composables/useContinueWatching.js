import { ref, onMounted, watch } from 'vue'
import { useCookie } from '#app'

export const useContinueWatching = () => {
  const MAX_GUEST_SLOTS = 12
  const STORAGE_KEY = 'kuroto:continue_watching_slots'
  const tokenCookie = useCookie('anilist_token')
  const isAuthenticated = !!tokenCookie?.value

  const slots = ref([])

  const loadLocal = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('continue_watching_slots')
      if (raw) slots.value = JSON.parse(raw)
    } catch {}
  }

  const saveLocal = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(slots.value))
    } catch {}
  }

  const init = async () => {
    if (isAuthenticated) {
      const { useAniListClient } = await import('@/composables/useAniListClient')
      const client = useAniListClient()
      const list = await client.fetchWatchlist()
      slots.value = list.filter(e => e.listStatus === 'CURRENT')
    } else {
      loadLocal()
    }
  }

  const addOrUpdate = (mediaId, progress) => {
    const existing = slots.value.find(s => s.mediaId === mediaId)
    if (existing) {
      existing.progress = progress
      existing.updatedAt = Date.now()
    } else {
      slots.value.push({ mediaId, progress, updatedAt: Date.now() })
    }
    if (!isAuthenticated && slots.value.length > MAX_GUEST_SLOTS) {
      slots.value = slots.value.slice(-MAX_GUEST_SLOTS)
    }
    saveLocal()
  }

  const remove = (mediaId) => {
    slots.value = slots.value.filter(s => s.mediaId !== mediaId)
    saveLocal()
  }

  watch(slots, () => {
    if (!isAuthenticated) saveLocal()
  })

  onMounted(init)

  return { slots, addOrUpdate, remove, isAuthenticated }
}
