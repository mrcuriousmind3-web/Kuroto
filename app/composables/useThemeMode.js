import { computed } from 'vue'

export const THEME_STORAGE_KEY = 'kuroto:theme-mode'

export function useThemeMode() {
  const themeMode = useState('kuroto_theme_mode', () => 'dark')

  const applyThemeToDom = (mode) => {
    if (!import.meta.client) return
    const next = mode === 'light' ? 'light' : 'dark'
    const html = document.documentElement
    html.classList.remove('dark', 'light')
    html.classList.add(next)
    html.style.colorScheme = next
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) {
      meta.setAttribute('content', next === 'light' ? '#f2f2f7' : '#0b0b0f')
    }
  }

  const setThemeMode = (mode) => {
    const next = mode === 'light' ? 'light' : 'dark'
    themeMode.value = next
    if (import.meta.client) {
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next)
      } catch {}
      applyThemeToDom(next)
    }
  }

  const toggleThemeMode = () => {
    setThemeMode(themeMode.value === 'dark' ? 'light' : 'dark')
  }

  const initThemeMode = () => {
    if (!import.meta.client) return
    let resolved = 'dark'
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY)
      if (saved === 'light' || saved === 'dark') {
        resolved = saved
      } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
        resolved = 'light'
      }
    } catch {}
    themeMode.value = resolved
    applyThemeToDom(resolved)
  }

  return {
    themeMode,
    isLight: computed(() => themeMode.value === 'light'),
    isDark: computed(() => themeMode.value !== 'light'),
    setThemeMode,
    toggleThemeMode,
    initThemeMode
  }
}
