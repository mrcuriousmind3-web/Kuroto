import { useCookie } from '#app'
import { useAniListClient } from '~/composables/useAniListClient'
import { computed } from 'vue'

let pendingInit = null
let syncTimer = null

function safeParseJson(raw, fallback) {
  if (!raw) return fallback
  try {
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function readClientSnapshot() {
  if (typeof window === 'undefined') return {}
  const basePrefs = safeParseJson(
    window.localStorage.getItem('kuroto:player-prefs') || window.localStorage.getItem('anikage:player-prefs'),
    {}
  )
  const playerPrefs = safeParseJson(window.localStorage.getItem('kuroto:artplayer-prefs'), null)
  const preferences = playerPrefs ? { ...basePrefs, player: { ...(basePrefs.player || {}), ...playerPrefs } } : basePrefs

  const watchlist = safeParseJson(window.localStorage.getItem('kuroto:guest-watchlist'), {})
  const progress = safeParseJson(
    window.localStorage.getItem('kuroto:local-progress') || window.localStorage.getItem('anikage:local-progress'),
    {}
  )
  const profile = safeParseJson(window.localStorage.getItem('kuroto:profile'), {})

  const ratings = {}
  for (let i = 0; i < window.localStorage.length; i++) {
    const key = window.localStorage.key(i)
    if (key && key.startsWith('kuroto:rating:')) {
      const id = key.slice('kuroto:rating:'.length)
      const val = Number(window.localStorage.getItem(key))
      if (id && Number.isFinite(val) && val > 0) ratings[id] = val
    }
  }

  return { preferences, watchlist, progress, ratings, profile }
}

export function applyAccountSnapshot(data = {}) {
  if (typeof window === 'undefined' || !data || typeof data !== 'object') return

  if (data.preferences && typeof data.preferences === 'object') {
    const existing = safeParseJson(window.localStorage.getItem('kuroto:player-prefs'), {})
    const incoming = data.preferences
    const preferIncoming = Number(incoming.updatedAt || 0) >= Number(existing.updatedAt || 0)
    const mergedPlayer = preferIncoming
      ? { ...(existing.player || {}), ...(incoming.player || {}) }
      : { ...(incoming.player || {}), ...(existing.player || {}) }
    const mergedPrefs = preferIncoming
      ? { ...existing, ...incoming, player: mergedPlayer }
      : { ...incoming, ...existing, player: mergedPlayer }

    window.localStorage.setItem('kuroto:player-prefs', JSON.stringify(mergedPrefs))
    if (mergedPrefs.player && Object.keys(mergedPrefs.player).length) {
      window.localStorage.setItem('kuroto:artplayer-prefs', JSON.stringify(mergedPrefs.player))
    }
  }

  if (data.watchlist && typeof data.watchlist === 'object') {
    const existingWl = safeParseJson(window.localStorage.getItem('kuroto:guest-watchlist'), {})
    const mergedWl = { ...existingWl }
    for (const [k, v] of Object.entries(data.watchlist)) {
      const prev = mergedWl[k]
      if (!prev || Number(v?.updatedAt || 0) >= Number(prev?.updatedAt || 0)) {
        mergedWl[k] = v
      }
    }
    window.localStorage.setItem('kuroto:guest-watchlist', JSON.stringify(mergedWl))
  }

  if (data.progress && typeof data.progress === 'object') {
    const existingProg = safeParseJson(window.localStorage.getItem('kuroto:local-progress'), {})
    const mergedProg = { ...existingProg }
    for (const [k, v] of Object.entries(data.progress)) {
      const prev = mergedProg[k]
      if (!prev || Number(v?.updatedAt || 0) >= Number(prev?.updatedAt || 0)) {
        mergedProg[k] = v
      }
    }
    window.localStorage.setItem('kuroto:local-progress', JSON.stringify(mergedProg))
  }

  if (data.ratings && typeof data.ratings === 'object') {
    for (const [id, val] of Object.entries(data.ratings)) {
      const num = Number(val)
      if (id && Number.isFinite(num) && num > 0) {
        window.localStorage.setItem(`kuroto:rating:${id}`, String(num))
      }
    }
  }

  if (data.profile && typeof data.profile === 'object') {
    const existingProf = safeParseJson(window.localStorage.getItem('kuroto:profile'), {})
    const incomingProf = data.profile
    const preferIncoming = Number(incomingProf.updatedAt || 0) >= Number(existingProf.updatedAt || 0)
    const mergedProf = preferIncoming
      ? { ...existingProf, ...incomingProf }
      : { ...incomingProf, ...existingProf }
    window.localStorage.setItem('kuroto:profile', JSON.stringify(mergedProf))
  }

  try {
    window.dispatchEvent(new CustomEvent('kuroto:prefs-updated'))
    window.dispatchEvent(new CustomEvent('kuroto:profile-updated'))
    window.dispatchEvent(new CustomEvent('kuroto:account-hydrated'))
  } catch {}
}

export const useAuth = () => {
  const anilistUser = useState('auth_anilist_user', () => null)
  const localUser = useState('auth_local_user', () => null)
  const token = useState('anilist_token', () => null)

  const anilistConnected = computed(() => !!token.value)
  const localLoggedIn = computed(() => !!localUser.value)
  const loggedIn = computed(() => localLoggedIn.value || anilistConnected.value)
  const user = computed(() => anilistUser.value || localUser.value || null)

  const userRole = computed(() => {
    const r = String(localUser.value?.role || 'member').toLowerCase()
    return r === 'creator' || r === 'dev' ? r : 'member'
  })
  const isCreator = computed(() => userRole.value === 'creator')
  const hasDevPerks = computed(() => userRole.value === 'creator' || userRole.value === 'dev')

  const loading = useState('auth_loading', () => true)
  const showAuthModal = useState('auth_modal_visible', () => false)

  const init = async (force = false) => {
    if (pendingInit && !force) return pendingInit

    const run = async () => {
      try {
        const cookie = useCookie('anilist_token')
        token.value = cookie?.value || null

        const tasks = []

        if (token.value) {
          tasks.push(
            useAniListClient()
              .fetchUser()
              .then((data) => {
                anilistUser.value = data || null
              })
              .catch(() => {
                anilistUser.value = null
              })
          )
        }

        if (import.meta.client) {
          tasks.push(
            $fetch('/api/auth/local/me', { credentials: 'include' })
              .then((res) => {
                if (res?.loggedIn && res?.user) {
                  localUser.value = res.user
                  if (res.data) applyAccountSnapshot(res.data)
                } else {
                  localUser.value = null
                }
              })
              .catch(() => {
                localUser.value = null
              })
          )
        }

        await Promise.all(tasks)
      } finally {
        loading.value = false
        pendingInit = null
      }
    }

    pendingInit = run()
    return pendingInit
  }

  const syncAccountSnapshot = async (partial = null, immediate = false) => {
    if (!import.meta.client || !localLoggedIn.value) return
    const runSync = async () => {
      try {
        const body = partial ? { ...readClientSnapshot(), ...partial } : readClientSnapshot()
        const res = await $fetch('/api/auth/local/sync', {
          method: 'POST',
          credentials: 'include',
          body
        })
        if (res?.user) localUser.value = res.user
        if (res?.data?.profile && import.meta.client) {
          window.localStorage.setItem('kuroto:profile', JSON.stringify(res.data.profile))
        }
      } catch (err) {
        console.warn('[auth] account sync failed:', err?.message || err)
      }
    }

    if (immediate) {
      if (syncTimer) clearTimeout(syncTimer)
      return await runSync()
    }

    if (syncTimer) clearTimeout(syncTimer)
    syncTimer = setTimeout(runSync, 15000)
  }

  const loginLocal = async ({ username, password }) => {
    const res = await $fetch('/api/auth/local/login', {
      method: 'POST',
      credentials: 'include',
      body: {
        username,
        password,
        snapshot: readClientSnapshot()
      }
    })
    if (res?.user) {
      localUser.value = res.user
      if (res.data) applyAccountSnapshot(res.data)
    }
    return res
  }

  const registerLocal = async ({ username, password, displayName }) => {
    const res = await $fetch('/api/auth/local/register', {
      method: 'POST',
      credentials: 'include',
      body: {
        username,
        password,
        displayName,
        snapshot: readClientSnapshot()
      }
    })
    if (res?.user) {
      localUser.value = res.user
      if (res.data) applyAccountSnapshot(res.data)
    }
    return res
  }

  const claimCreatorPerks = async (creatorKey, devTitle = 'Website Creator') => {
    const res = await $fetch('/api/auth/local/claim-creator', {
      method: 'POST',
      credentials: 'include',
      body: { creatorKey, devTitle }
    })
    if (res?.user) {
      localUser.value = res.user
      if (res.data) applyAccountSnapshot(res.data)
    }
    return res
  }

  const claimDevPerks = async (devKey, devTitle = 'Fellow Developer') => {
    const res = await $fetch('/api/auth/local/claim-dev', {
      method: 'POST',
      credentials: 'include',
      body: { devKey, devTitle }
    })
    if (res?.user) {
      localUser.value = res.user
      if (res.data) applyAccountSnapshot(res.data)
    }
    return res
  }

  const grantDevPerk = async ({ targetUsername, role = 'dev', devTitle = '' }) => {
    const res = await $fetch('/api/auth/local/grant-perk', {
      method: 'POST',
      credentials: 'include',
      body: { targetUsername, role, devTitle }
    })
    if (res?.user) {
      localUser.value = res.user
    }
    return res
  }

  const openLoginModal = () => {
    showAuthModal.value = true
  }

  const login = () => {
    if (import.meta.client) {
      window.location.href = '/api/auth/anilist/login'
    }
  }

  const signOutLocal = async () => {
    try {
      await $fetch('/api/auth/local/logout', { method: 'POST', credentials: 'include' })
    } catch {}
    localUser.value = null
  }

  const signOutAnilist = async () => {
    try {
      await $fetch('/api/auth/anilist/logout', { method: 'POST', credentials: 'include' })
    } catch {}
    const cookie = useCookie('anilist_token')
    cookie.value = null
    token.value = null
    anilistUser.value = null
  }

  const logout = async () => {
    await Promise.all([
      localUser.value ? signOutLocal() : Promise.resolve(),
      token.value ? signOutAnilist() : Promise.resolve()
    ])
  }

  return {
    user,
    localUser,
    anilistUser,
    token,
    loggedIn,
    localLoggedIn,
    anilistConnected,
    userRole,
    isCreator,
    hasDevPerks,
    loading,
    showAuthModal,
    openLoginModal,
    loginLocal,
    registerLocal,
    claimCreatorPerks,
    claimDevPerks,
    grantDevPerk,
    syncAccountSnapshot,
    signOutLocal,
    signOutAnilist,
    login,
    logout,
    init
  }
}
