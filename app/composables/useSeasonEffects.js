import { computed } from 'vue'

export const SEASON_STORAGE_KEY = 'kuroto:season-mode'

export const SEASON_OPTIONS = [
  { id: 'auto', label: 'Auto (Calendar)', icon: '🗓️', desc: 'Follows real holidays & seasons' },
  { id: 'christmas', label: 'Christmas', icon: '🎄', desc: 'Snow, Santa hat, string lights & crimson glow' },
  { id: 'winter', label: 'Winter', icon: '❄️', desc: 'Frosty snowstorm & icy glass aura' },
  { id: 'spring', label: 'Spring', icon: '🌸', desc: 'Drifting sakura cherry-blossom petals' },
  { id: 'summer', label: 'Summer', icon: '☀️', desc: 'Warm sunbeams & twilight fireflies' },
  { id: 'autumn', label: 'Autumn', icon: '🍁', desc: 'Falling maple leaves & amber sunset' },
  { id: 'back-to-school', label: 'School Return', icon: '🎒', desc: 'Campus stars, sakura & study vibes' },
  { id: 'off', label: 'Off', icon: '🚫', desc: 'Disable seasonal particles & hats' }
]

export function detectCalendarSeason(date = new Date()) {
  const m = date.getMonth() + 1
  const d = date.getDate()

  if (m === 12 && d >= 15) return 'christmas'
  if (m === 12 || m <= 2) return 'winter'
  if (m >= 3 && m <= 5) return 'spring'
  if (m >= 6 && (m < 8 || d < 20)) return 'summer'
  if ((m === 8 && d >= 20) || (m === 9 && d <= 15)) return 'back-to-school'
  return 'autumn'
}

export function useSeasonEffects() {
  const seasonSetting = useState('kuroto_season_setting', () => 'auto')

  const activeSeason = computed(() => {
    if (seasonSetting.value === 'off') return 'off'
    if (seasonSetting.value === 'auto') return detectCalendarSeason()
    return seasonSetting.value
  })

  const activeMeta = computed(
    () => SEASON_OPTIONS.find(s => s.id === activeSeason.value) || SEASON_OPTIONS[1]
  )

  const applySeasonToDom = (seasonId) => {
    if (!import.meta.client) return
    document.documentElement.setAttribute('data-season', seasonId)
  }

  const setSeasonMode = (id) => {
    const valid = SEASON_OPTIONS.some(o => o.id === id) ? id : 'auto'
    seasonSetting.value = valid
    if (import.meta.client) {
      try {
        window.localStorage.setItem(SEASON_STORAGE_KEY, valid)
      } catch {}
      applySeasonToDom(activeSeason.value)
    }
  }

  const cycleSeasonMode = () => {
    const order = ['auto', 'christmas', 'winter', 'spring', 'summer', 'autumn', 'back-to-school', 'off']
    const idx = order.indexOf(seasonSetting.value)
    setSeasonMode(order[(idx + 1) % order.length])
  }

  const initSeasonMode = () => {
    if (!import.meta.client) return
    try {
      const saved = window.localStorage.getItem(SEASON_STORAGE_KEY)
      if (saved && SEASON_OPTIONS.some(o => o.id === saved)) {
        seasonSetting.value = saved
      }
    } catch {}
    applySeasonToDom(activeSeason.value)
  }

  return {
    seasonSetting,
    activeSeason,
    activeMeta,
    SEASON_OPTIONS,
    setSeasonMode,
    cycleSeasonMode,
    initSeasonMode
  }
}
