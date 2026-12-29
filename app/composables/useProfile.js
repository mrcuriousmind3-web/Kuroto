import { computed } from 'vue'
import { useAuth } from '~/composables/useAuth'

export const PROFILE_STORAGE_KEY = 'kuroto:profile'
export const CONTACT_PERKS_URL = 'https://yapin.gg/invite/Da4EFGVRhb'

export function canUsePerk(tier = 'free', userRole = 'member') {
  if (tier === 'creator') return userRole === 'creator'
  if (tier === 'dev') return userRole === 'creator' || userRole === 'dev'
  return true
}

export const DEFAULT_PROFILE = () => ({
  displayName: '',
  pronouns: 'any/watch',
  bio: 'Streaming anime in crisp Crimson & Black on Kuroto.',
  status: 'watching',
  customStatusEmoji: '🍿',
  customStatusText: 'Binging anime ad-free on Kuroto',
  avatar: '/avatar-fallback.svg',
  avatarDecoration: 'bunny-ears',
  bannerPreset: 'crimson-eclipse',
  bannerUrl: '',
  profileEffect: 'crimson-embers',
  nameplateStyle: 'crimson-glow',
  themeColors: {
    primary: '#dc2626',
    accent: '#18181b'
  },
  badges: ['nitro-free', 'kuroto-bunny', 'otaku-elite'],
  favoriteGenres: ['Action', 'Fantasy', 'Sci-Fi'],
  favoriteQuote: '',
  updatedAt: 0
})

export const STATUS_OPTIONS = [
  { id: 'online', label: 'Online', color: '#22c55e', desc: 'Active & ready to watch' },
  { id: 'watching', label: 'Watching', color: '#ef4444', desc: 'Locked into an episode' },
  { id: 'idle', label: 'Idle', color: '#f59e0b', desc: 'Stepped away for ramen' },
  { id: 'dnd', label: 'Do Not Disturb', color: '#dc2626', desc: 'No spoilers allowed' },
  { id: 'invisible', label: 'Invisible', color: '#71717a', desc: 'Lurking in shadow' }
]

export const AVATAR_DECORATIONS = [
  { id: 'none', name: 'None', desc: 'Clean circular avatar', tier: 'free' },
  { id: 'bunny-ears', name: 'Kuroto Bunny Ears', desc: 'Signature crimson bunny ears', tier: 'free' },
  { id: 'giorno-ladybug-halo', name: 'Golden Ladybug', desc: 'Giorno gold & rose ring with ladybug crest', tier: 'free' },
  { id: 'josuke-diamond-frame', name: 'Crazy Diamond Ring', desc: 'Josuke cyan & pink heart diamond frame', tier: 'free' },
  { id: 'win98-bevel', name: 'Windows 98 Bevel', desc: 'Classic 3D raised pixel frame', tier: 'free' },
  { id: 'crimson-halo', name: 'Crimson Halo', desc: 'Pulsing red neon energy ring', tier: 'free' },
  { id: 'sakura-spin', name: 'Sakura Orbit', desc: 'Rotating cherry-blossom petals', tier: 'free' },
  { id: 'cyber-glitch', name: 'Cyber Frame', desc: 'Animated sci-fi HUD reticle', tier: 'free' },
  { id: 'golden-crown', name: 'Royal Crown', desc: 'Floating gold anime crown & stars', tier: 'free' },
  { id: 'void-eclipse', name: 'Void Eclipse', desc: 'Swirling crimson solar eclipse', tier: 'free' },
  { id: 'dev-binary-ring', name: 'Dev Overdrive Circuit', desc: 'Cyan & crimson developer orbital HUD', tier: 'dev' },
  { id: 'dev-neon-oni', name: 'Cyber Oni Horns', desc: 'Exclusive fellow dev neon horns', tier: 'dev' },
  { id: 'creator-mythic-aura', name: 'Mythic Sovereign', desc: 'Creator gold-crimson double rune halo', tier: 'creator' },
  { id: 'creator-bunny-empress', name: 'Imperial Bunny Crown', desc: 'Creator-exclusive gilded bunny ears', tier: 'creator' }
]

export const PROFILE_EFFECTS = [
  { id: 'none', name: 'None', desc: 'No overlay effect', tier: 'free' },
  { id: 'crimson-embers', name: 'Crimson Embers', desc: 'Rising glowing sparks across card', tier: 'free' },
  { id: 'giorno-menacing', name: 'Golden Wind (ゴゴゴ)', desc: 'Drifting gold menacing aura & life sparks', tier: 'free' },
  { id: 'josuke-dorara', name: 'Crazy Diamond (ドドド)', desc: 'Shining cyan & pink restorative diamond shimmer', tier: 'free' },
  { id: 'win98-crt', name: 'Win98 CRT Monitor', desc: 'Retro 1998 scanlines & phosphor glow', tier: 'free' },
  { id: 'sakura-petals', name: 'Sakura Petals', desc: 'Drifting pink blossom petals', tier: 'free' },
  { id: 'starfall', name: 'Midnight Starfall', desc: 'Twinkling astral constellation', tier: 'free' },
  { id: 'cyber-scanlines', name: 'Cyber Scanlines', desc: 'Animated hologram grid & pulse', tier: 'free' },
  { id: 'dev-code-rain', name: 'Matrix Crimson Cascade', desc: 'Fellow Dev terminal code streaks', tier: 'dev' },
  { id: 'dev-overclock', name: 'Reactor Overclock', desc: 'Fellow Dev electric perimeter pulse', tier: 'dev' },
  { id: 'creator-domain-expansion', name: 'Domain Expansion', desc: 'Creator swirling crimson katana aura', tier: 'creator' },
  { id: 'creator-nebula-prism', name: 'Astral Sovereign', desc: 'Creator prismatic starlight aurora', tier: 'creator' }
]

export const NAMEPLATE_STYLES = [
  { id: 'default', name: 'Classic Crisp', tier: 'free' },
  { id: 'crimson-glow', name: 'Crimson Glow', tier: 'free' },
  { id: 'giorno-gold', name: 'Golden Requiem', tier: 'free' },
  { id: 'josuke-crazy-diamond', name: 'Crazy Diamond', tier: 'free' },
  { id: 'win98-pixel', name: 'Win98 System', tier: 'free' },
  { id: 'gradient-shift', name: 'Aurora Gradient', tier: 'free' },
  { id: 'cyber-tag', name: 'HUD Monospace', tier: 'free' },
  { id: 'dev-hologram', name: 'Dev Hologram', tier: 'dev' },
  { id: 'creator-royal', name: 'Creator Sovereign Gold', tier: 'creator' }
]

export const PROFILE_THEMES = [
  { id: 'crimson-void', name: 'Crimson Void', primary: '#dc2626', accent: '#18181b' },
  { id: 'giorno-requiem', name: 'Giorno Gold', primary: '#eab308', accent: '#db2777' },
  { id: 'josuke-diamond', name: 'Josuke Diamond', primary: '#38bdf8', accent: '#f472b6' },
  { id: 'win98-classic', name: 'Windows 98', primary: '#008080', accent: '#000080' },
  { id: 'sakura-dusk', name: 'Sakura Dusk', primary: '#ec4899', accent: '#3b0764' },
  { id: 'cyber-pulse', name: 'Cyber Pulse', primary: '#06b6d4', accent: '#0f172a' },
  { id: 'midnight-gold', name: 'Midnight Gold', primary: '#f59e0b', accent: '#1c1917' },
  { id: 'abyssal-violet', name: 'Abyssal Violet', primary: '#8b5cf6', accent: '#09090b' },
  { id: 'emerald-shikai', name: 'Emerald Blade', primary: '#10b981', accent: '#064e3b' },
  { id: 'soul-society', name: 'Soul Society', primary: '#38bdf8', accent: '#0f172a' },
  { id: 'crimson-akatsuki', name: 'Crimson Cloud', primary: '#ef4444', accent: '#09090b' }
]

export const PRESET_BANNERS = [
  {
    id: 'crimson-eclipse',
    name: 'Crimson Eclipse',
    style: 'radial-gradient(circle at 80% 20%, rgba(239,68,68,0.65), transparent 55%), linear-gradient(135deg, #09090b 0%, #450a0a 50%, #dc2626 100%)'
  },
  {
    id: 'giorno-golden-wind',
    name: 'Golden Wind (Giorno)',
    style: 'radial-gradient(circle at 78% 22%, rgba(250,204,21,0.72), transparent 52%), radial-gradient(circle at 18% 82%, rgba(219,39,119,0.58), transparent 54%), repeating-linear-gradient(135deg, rgba(254,240,138,0.06) 0px, rgba(254,240,138,0.06) 2px, transparent 2px, transparent 16px), linear-gradient(135deg, #1e0a24 0%, #6b1448 48%, #ca8a04 100%)'
  },
  {
    id: 'josuke-morioh',
    name: 'Morioh Sky (Josuke)',
    style: 'radial-gradient(circle at 80% 20%, rgba(244,114,182,0.58), transparent 52%), radial-gradient(circle at 22% 76%, rgba(56,189,248,0.68), transparent 56%), repeating-linear-gradient(45deg, rgba(255,255,255,0.05) 0px, rgba(255,255,255,0.05) 2px, transparent 2px, transparent 18px), linear-gradient(135deg, #1e1b4b 0%, #3730a3 40%, #0284c7 78%, #f472b6 100%)'
  },
  {
    id: 'win98-desktop',
    name: 'Win98 Teal Desktop',
    style: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 1px, transparent 1px, transparent 4px), linear-gradient(135deg, #008080 0%, #005f5f 60%, #000080 100%)'
  },
  {
    id: 'sakura-night',
    name: 'Sakura Night',
    style: 'radial-gradient(circle at 20% 30%, rgba(244,114,182,0.55), transparent 55%), linear-gradient(135deg, #09090b 0%, #500724 55%, #be185d 100%)'
  },
  {
    id: 'cyber-tokyo',
    name: 'Cyber Tokyo',
    style: 'radial-gradient(circle at 85% 25%, rgba(34,211,238,0.5), transparent 50%), linear-gradient(135deg, #020617 0%, #1e1b4b 55%, #0891b2 100%)'
  },
  {
    id: 'obsidian-katana',
    name: 'Obsidian Blade',
    style: 'repeating-linear-gradient(125deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 2px, transparent 2px, transparent 14px), linear-gradient(135deg, #000000 0%, #27272a 100%)'
  },
  {
    id: 'sunset-shonen',
    name: 'Solar Flare',
    style: 'radial-gradient(circle at 70% 15%, rgba(251,191,36,0.6), transparent 50%), linear-gradient(135deg, #1c1917 0%, #7c2d12 55%, #dc2626 100%)'
  },
  {
    id: 'phantom-aura',
    name: 'Phantom Aura',
    style: 'radial-gradient(circle at 30% 80%, rgba(168,85,247,0.55), transparent 55%), linear-gradient(135deg, #09090b 0%, #2e1065 60%, #7c3aed 100%)'
  }
]

const svgDataUri = (svg) => `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`

export const PRESET_AVATARS = [
  { id: 'kuroto-bunny', name: 'Kuroto Bunny', src: '/avatar-fallback.svg' },
  {
    id: 'giorno-crest',
    name: 'Giorno Ladybug',
    src: svgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="gg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#3b0764"/><stop offset="55%" stop-color="#db2777"/><stop offset="100%" stop-color="#eab308"/></linearGradient></defs><rect width="120" height="120" fill="url(#gg)"/><circle cx="60" cy="60" r="42" fill="none" stroke="#fde047" stroke-width="4"/><ellipse cx="60" cy="66" rx="22" ry="26" fill="#eab308" stroke="#fef9c3" stroke-width="2.5"/><path d="M44 46 Q60 32 76 46 Q68 54 60 54 Q52 54 44 46 Z" fill="#09090b"/><line x1="60" y1="54" x2="60" y2="92" stroke="#09090b" stroke-width="3.5"/><circle cx="50" cy="64" r="4.5" fill="#09090b"/><circle cx="70" cy="64" r="4.5" fill="#09090b"/><circle cx="51" cy="79" r="3.8" fill="#09090b"/><circle cx="69" cy="79" r="3.8" fill="#09090b"/><circle cx="60" cy="30" r="4" fill="#fde047"/></svg>`)
  },
  {
    id: 'josuke-crest',
    name: 'Josuke Diamond',
    src: svgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="jd" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e1b4b"/><stop offset="55%" stop-color="#0284c7"/><stop offset="100%" stop-color="#f472b6"/></linearGradient></defs><rect width="120" height="120" fill="url(#jd)"/><polygon points="60,16 98,60 60,104 22,60" fill="none" stroke="#7dd3fc" stroke-width="4"/><path d="M60 88 C60 88 30 69 30 48 C30 37 39 30 49 30 C55 30 60 35 60 35 C60 35 65 30 71 30 C81 30 90 37 90 48 C90 69 60 88 60 88 Z" fill="#f472b6" stroke="#fde68a" stroke-width="3"/><polygon points="60,44 72,58 60,72 48,58" fill="#38bdf8" stroke="#e0f2fe" stroke-width="2"/></svg>`)
  },
  {
    id: 'crimson-kitsune',
    name: 'Crimson Kitsune',
    src: svgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#18181b"/><stop offset="100%" stop-color="#dc2626"/></linearGradient></defs><rect width="120" height="120" fill="url(#g)"/><polygon points="24,18 46,48 18,54" fill="#ef4444"/><polygon points="96,18 74,48 102,54" fill="#ef4444"/><circle cx="60" cy="68" r="30" fill="#fafafa"/><path d="M44 65 L52 61 L50 69 Z M76 65 L68 61 L70 69 Z" fill="#dc2626"/><circle cx="60" cy="76" r="3" fill="#18181b"/></svg>`)
  },
  {
    id: 'shadow-mecha',
    name: 'Cyber Visor',
    src: svgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="#09090b"/><circle cx="60" cy="60" r="42" fill="#18181b" stroke="#dc2626" stroke-width="3"/><rect x="28" y="48" width="64" height="18" rx="9" fill="#ef4444"/><rect x="34" y="53" width="24" height="6" rx="3" fill="#ffffff" opacity="0.85"/><path d="M44 82 H76" stroke="#71717a" stroke-width="4" stroke-linecap="round"/></svg>`)
  },
  {
    id: 'sakura-spirit',
    name: 'Sakura Spirit',
    src: svgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="s" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#3b0764"/><stop offset="100%" stop-color="#ec4899"/></linearGradient></defs><rect width="120" height="120" fill="url(#s)"/><circle cx="60" cy="60" r="24" fill="#fbcfe8"/><circle cx="60" cy="36" r="10" fill="#f472b6"/><circle cx="82" cy="52" r="10" fill="#f472b6"/><circle cx="74" cy="78" r="10" fill="#f472b6"/><circle cx="46" cy="78" r="10" fill="#f472b6"/><circle cx="38" cy="52" r="10" fill="#f472b6"/><circle cx="60" cy="60" r="9" fill="#be185d"/></svg>`)
  },
  {
    id: 'moon-oni',
    name: 'Crescent Oni',
    src: svgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="#050505"/><path d="M78 24 A36 36 0 1 0 94 86 A28 28 0 1 1 78 24 Z" fill="#ef4444"/><circle cx="44" cy="58" r="5" fill="#ffffff"/><polygon points="26,28 38,44 22,46" fill="#ffffff" opacity="0.85"/></svg>`)
  }
]

export const PROFILE_BADGES = [
  { id: 'nitro-free', label: 'Kuroto Nitro Free', icon: '✦', color: '#ec4899', tier: 'free' },
  { id: 'kuroto-bunny', label: 'Bunny Squad', icon: '🐰', color: '#ef4444', tier: 'free' },
  { id: 'giorno-gangstar', label: 'Gang-Star', icon: '🐞', color: '#eab308', tier: 'free' },
  { id: 'josuke-diamond', label: 'Crazy Diamond', icon: '💎', color: '#38bdf8', tier: 'free' },
  { id: 'win98-retro', label: 'Win98 Retro', icon: '💾', color: '#2dd4bf', tier: 'free' },
  { id: 'otaku-elite', label: 'Anime Connoisseur', icon: '🎬', color: '#f59e0b', tier: 'free' },
  { id: 'manga-reader', label: 'Manga Archivist', icon: '📖', color: '#38bdf8', tier: 'free' },
  { id: 'binge-master', label: 'Binge Master', icon: '⚡', color: '#a855f7', tier: 'free' },
  { id: 'night-owl', label: 'Late Night Watcher', icon: '🌙', color: '#6366f1', tier: 'free' },
  { id: 'sub-purist', label: 'Sub Purist', icon: '🇯🇵', color: '#f43f5e', tier: 'free' },
  { id: 'dub-enjoyer', label: 'Dub Enjoyer', icon: '🎧', color: '#14b8a6', tier: 'free' },
  { id: 'never-skip-op', label: 'Never Skip OP', icon: '🎵', color: '#eab308', tier: 'free' },
  { id: 'shonen-spirit', label: 'Shonen Spirit', icon: '🔥', color: '#ef4444', tier: 'free' },
  { id: 'isekai-traveler', label: 'Isekai Traveler', icon: '🌀', color: '#8b5cf6', tier: 'free' },
  { id: 'waifu-collector', label: 'Waifu Collector', icon: '💖', color: '#ec4899', tier: 'free' },
  { id: 'cloud-synced', label: 'Cloud Verified', icon: '☁', color: '#10b981', tier: 'free' },
  { id: 'zero-ads', label: 'Ad-Free Purist', icon: '🛡', color: '#dc2626', tier: 'free' },
  { id: 'kuroto-dev', label: 'Fellow Developer', icon: '💻', color: '#22d3ee', tier: 'dev' },
  { id: 'early-architect', label: 'Core Contributor', icon: '🔧', color: '#f97316', tier: 'dev' },
  { id: 'uryu-ishida-glazer', label: 'Uryu Ishida Glazer', icon: '🌸', color: '#60a5fa', tier: 'dev' },
  { id: 'kuroto-creator', label: 'Kuroto Creator', icon: '👑', color: '#fbbf24', tier: 'creator' },
  { id: 'perk-granter', label: 'Perks Architect', icon: '🔱', color: '#ef4444', tier: 'creator' }
]

let listenerBound = false

export function loadStoredProfile() {
  const base = DEFAULT_PROFILE()
  if (typeof window === 'undefined') return base
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY)
    if (!raw) return base
    const parsed = JSON.parse(raw)
    return {
      ...base,
      ...parsed,
      themeColors: {
        ...base.themeColors,
        ...(parsed?.themeColors || {})
      },
      badges: Array.isArray(parsed?.badges) ? parsed.badges : base.badges,
      favoriteGenres: Array.isArray(parsed?.favoriteGenres) ? parsed.favoriteGenres : base.favoriteGenres
    }
  } catch {
    return base
  }
}

export function resizeImageFileToDataUrl(file, maxWidth = 320, maxHeight = 320, quality = 0.85) {
  return new Promise((resolve, reject) => {
    if (!file || typeof window === 'undefined') {
      reject(new Error('Invalid image file'))
      return
    }
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Could not read file'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('Invalid image format'))
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width, maxHeight / img.height)
        const w = Math.max(1, Math.round(img.width * scale))
        const h = Math.max(1, Math.round(img.height * scale))
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, w, h)
        let out = canvas.toDataURL('image/webp', quality)
        if (!out.startsWith('data:image/webp')) {
          out = canvas.toDataURL('image/png')
        }
        resolve(out)
      }
      img.src = String(reader.result)
    }
    reader.readAsDataURL(file)
  })
}

export const useProfile = () => {
  const { user, localUser, localLoggedIn, userRole, syncAccountSnapshot } = useAuth()
  const profile = useState('kuroto_profile', () => DEFAULT_PROFILE())

  const refreshFromStorage = () => {
    if (import.meta.client) {
      profile.value = loadStoredProfile()
    }
  }

  if (import.meta.client) {
    if (!profile.value.updatedAt) {
      const stored = loadStoredProfile()
      if (stored.updatedAt || window.localStorage.getItem(PROFILE_STORAGE_KEY)) {
        profile.value = stored
      }
    }
    if (!listenerBound) {
      listenerBound = true
      window.addEventListener('kuroto:profile-updated', refreshFromStorage)
      window.addEventListener('kuroto:account-hydrated', refreshFromStorage)
    }
  }

  const effectiveName = computed(
    () => profile.value.displayName?.trim() || user.value?.name || localUser.value?.username || 'Kuroto Watcher'
  )
  const effectiveHandle = computed(
    () => localUser.value?.username || (user.value?.name ? String(user.value.name).toLowerCase().replace(/\s+/g, '') : 'guest_watcher')
  )
  const effectiveAvatar = computed(() => {
    if (profile.value.avatar && profile.value.avatar !== '/avatar-fallback.svg') return profile.value.avatar
    return user.value?.avatar?.large || profile.value.avatar || '/avatar-fallback.svg'
  })

  const currentStatusMeta = computed(
    () => STATUS_OPTIONS.find(s => s.id === profile.value.status) || STATUS_OPTIONS[1]
  )

  const currentBannerStyle = computed(() => {
    if (profile.value.bannerUrl) {
      return `url("${profile.value.bannerUrl}") center / cover no-repeat`
    }
    const preset = PRESET_BANNERS.find(b => b.id === profile.value.bannerPreset) || PRESET_BANNERS[0]
    return preset.style
  })

  const updateProfile = async (patch, syncNow = true) => {
    const next = {
      ...profile.value,
      ...patch,
      themeColors: {
        ...(profile.value.themeColors || DEFAULT_PROFILE().themeColors),
        ...(patch?.themeColors || {})
      },
      updatedAt: Date.now()
    }
    profile.value = next
    if (import.meta.client) {
      try {
        window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(next))
        window.dispatchEvent(new CustomEvent('kuroto:profile-updated'))
      } catch {}
    }
    if (localUser.value) {
      localUser.value = {
        ...localUser.value,
        name: next.displayName || localUser.value.username,
        avatar: { large: next.avatar || '/avatar-fallback.svg' },
        profile: next
      }
    }
    if (localLoggedIn.value && syncNow) {
      await syncAccountSnapshot({ profile: next }, true)
    }
    return next
  }

  const resetProfile = async () => {
    const clean = { ...DEFAULT_PROFILE(), updatedAt: Date.now() }
    return await updateProfile(clean, true)
  }

  return {
    profile,
    userRole,
    effectiveName,
    effectiveHandle,
    effectiveAvatar,
    currentStatusMeta,
    currentBannerStyle,
    updateProfile,
    resetProfile,
    refreshFromStorage
  }
}
