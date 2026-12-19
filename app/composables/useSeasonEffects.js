import { computed } from 'vue'

export const SEASON_STORAGE_KEY = 'kuroto:season-mode'

export const SEASON_OPTIONS = [
  { id: 'off', label: 'Off', icon: '🚫', desc: 'Lightweight clean appearance' }
]

export function detectCalendarSeason() {
  return 'off'
}

export function useSeasonEffects() {
  const seasonSetting = useState('kuroto_season_setting', () => 'off')
  const activeSeason = computed(() => 'off')
  const activeMeta = computed(() => SEASON_OPTIONS[0])

  const setSeasonMode = () => {
    seasonSetting.value = 'off'
    if (import.meta.client) {
      document.documentElement.removeAttribute('data-season')
    }
  }

  const cycleSeasonMode = () => {}

  const initSeasonMode = () => {
    if (!import.meta.client) return
    document.documentElement.removeAttribute('data-season')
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
