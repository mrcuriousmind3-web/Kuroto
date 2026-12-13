<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import DiscordProfileCard from '~/components/DiscordProfileCard.vue'
import AvatarWithDecoration from '~/components/AvatarWithDecoration.vue'
import {
  useProfile,
  DEFAULT_PROFILE,
  STATUS_OPTIONS,
  AVATAR_DECORATIONS,
  PROFILE_EFFECTS,
  NAMEPLATE_STYLES,
  PROFILE_THEMES,
  PRESET_BANNERS,
  PRESET_AVATARS,
  PROFILE_BADGES,
  resizeImageFileToDataUrl
} from '~/composables/useProfile'
import { useAuth } from '~/composables/useAuth'

useHead({ title: 'Profile Customizer — Kuroto' })

const { profile, updateProfile, resetProfile } = useProfile()
const { localLoggedIn, openLoginModal, init } = useAuth()

const activeSection = ref('identity')
const saving = ref(false)
const saveBannerMsg = ref('')
const uploadError = ref('')

const sections = [
  { id: 'identity', label: 'Identity & Status' },
  { id: 'avatar', label: 'Avatar & Frames' },
  { id: 'banner', label: 'Banner & Effects' },
  { id: 'theme', label: 'Theme & Badges' }
]

const STATUS_EMOJIS = ['🍿', '🐰', '🔥', '✨', '🌙', '🎧', '📖', '⚔️', '💜', '😴']
const GENRE_OPTIONS = [
  'Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Horror',
  'Mecha', 'Mystery', 'Psychological', 'Romance', 'Sci-Fi', 'Slice of Life', 'Supernatural', 'Thriller'
]

const draft = reactive(DEFAULT_PROFILE())

function syncDraftFromProfile() {
  const src = profile.value || DEFAULT_PROFILE()
  draft.displayName = src.displayName || ''
  draft.pronouns = src.pronouns || ''
  draft.bio = src.bio || ''
  draft.status = src.status || 'watching'
  draft.customStatusEmoji = src.customStatusEmoji || ''
  draft.customStatusText = src.customStatusText || ''
  draft.avatar = src.avatar || '/avatar-fallback.svg'
  draft.avatarDecoration = src.avatarDecoration || 'bunny-ears'
  draft.bannerPreset = src.bannerPreset || 'crimson-eclipse'
  draft.bannerUrl = src.bannerUrl || ''
  draft.profileEffect = src.profileEffect || 'crimson-embers'
  draft.nameplateStyle = src.nameplateStyle || 'crimson-glow'
  draft.themeColors = {
    primary: src.themeColors?.primary || '#dc2626',
    accent: src.themeColors?.accent || '#18181b'
  }
  draft.badges = Array.isArray(src.badges) ? [...src.badges] : ['nitro-free', 'kuroto-bunny']
  draft.favoriteGenres = Array.isArray(src.favoriteGenres) ? [...src.favoriteGenres] : []
  draft.favoriteQuote = src.favoriteQuote || ''
}

onMounted(async () => {
  syncDraftFromProfile()
  await init()
  syncDraftFromProfile()
})

watch(profile, () => {
  syncDraftFromProfile()
})

async function handleSave() {
  saving.value = true
  saveBannerMsg.value = ''
  uploadError.value = ''
  try {
    await updateProfile({
      displayName: draft.displayName,
      pronouns: draft.pronouns,
      bio: draft.bio,
      status: draft.status,
      customStatusEmoji: draft.customStatusEmoji,
      customStatusText: draft.customStatusText,
      avatar: draft.avatar,
      avatarDecoration: draft.avatarDecoration,
      bannerPreset: draft.bannerPreset,
      bannerUrl: draft.bannerUrl,
      profileEffect: draft.profileEffect,
      nameplateStyle: draft.nameplateStyle,
      themeColors: { ...draft.themeColors },
      badges: [...draft.badges],
      favoriteGenres: [...draft.favoriteGenres],
      favoriteQuote: draft.favoriteQuote
    }, true)
    saveBannerMsg.value = localLoggedIn.value
      ? 'Saved to browser & Kuroto Cloud!'
      : 'Saved locally! Sign in anytime to sync across devices.'
    setTimeout(() => { saveBannerMsg.value = '' }, 3200)
  } finally {
    saving.value = false
  }
}

async function handleReset() {
  await resetProfile()
  syncDraftFromProfile()
  saveBannerMsg.value = 'Profile reset to Kuroto defaults.'
  setTimeout(() => { saveBannerMsg.value = '' }, 2500)
}

async function onAvatarUpload(e) {
  const file = e.target.files?.[0]
  e.target.value = ''
  if (!file) return
  uploadError.value = ''
  try {
    draft.avatar = await resizeImageFileToDataUrl(file, 256, 256, 0.86)
  } catch (err) {
    uploadError.value = err?.message || 'Could not process avatar image.'
  }
}

async function onBannerUpload(e) {
  const file = e.target.files?.[0]
  e.target.value = ''
  if (!file) return
  uploadError.value = ''
  try {
    draft.bannerUrl = await resizeImageFileToDataUrl(file, 800, 280, 0.82)
  } catch (err) {
    uploadError.value = err?.message || 'Could not process banner image.'
  }
}

function toggleBadge(id) {
  const idx = draft.badges.indexOf(id)
  if (idx !== -1) {
    draft.badges.splice(idx, 1)
  } else {
    draft.badges.push(id)
  }
}

function toggleGenre(genre) {
  const idx = draft.favoriteGenres.indexOf(genre)
  if (idx !== -1) {
    draft.favoriteGenres.splice(idx, 1)
  } else if (draft.favoriteGenres.length < 6) {
    draft.favoriteGenres.push(genre)
  }
}

function applyThemePreset(preset) {
  draft.themeColors = { primary: preset.primary, accent: preset.accent }
}
</script>

<template>
  <main class="min-h-screen bg-black px-4 pt-24 pb-24 text-white sm:px-6 lg:px-8">
    <div class="mx-auto max-w-6xl">
      <!-- Top Studio Header -->
      <div class="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#0a0a0a]/90 px-5 py-4">
        <div>
          <div class="flex items-center gap-2">
            <span class="rounded-full bg-primary/20 px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-primary uppercase">
              Discord Nitro Perks — 100% Free
            </span>
          </div>
          <h1 class="mt-1.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">Profile Customizer Studio</h1>
          <p class="mt-1 text-xs text-zinc-400 sm:text-sm">
            Customize your avatar frames, animated effects, dual gradient themes, banner, custom status, and badges completely free.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <button
            v-if="!localLoggedIn"
            type="button"
            @click="openLoginModal()"
            class="rounded-xl border border-primary/40 bg-primary/10 px-4 py-2 text-xs font-bold text-primary transition-colors hover:bg-primary/20"
          >
            Sign In to Sync Cloud
          </button>
          <button
            type="button"
            @click="handleReset"
            class="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-zinc-300 transition-colors hover:bg-white/10"
          >
            Reset Defaults
          </button>
          <button
            type="button"
            @click="handleSave"
            :disabled="saving"
            class="rounded-xl bg-primary px-5 py-2 text-xs font-bold text-white shadow-lg shadow-primary/30 transition-all hover:bg-primary/90 disabled:opacity-50"
          >
            {{ saving ? 'Saving...' : 'Save Profile' }}
          </button>
        </div>
      </div>

      <div v-if="saveBannerMsg" class="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-300">
        {{ saveBannerMsg }}
      </div>
      <div v-if="uploadError" class="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs font-medium text-red-300">
        {{ uploadError }}
      </div>

      <div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <!-- Left Sticky Discord Card Live Preview -->
        <div class="lg:col-span-5">
          <div class="lg:sticky lg:top-24 space-y-3">
            <div class="text-xs font-bold tracking-wider text-zinc-400 uppercase">Live Profile Card Preview</div>
            <DiscordProfileCard :override-profile="draft" show-stats />
          </div>
        </div>

        <!-- Right Studio Controls -->
        <div class="lg:col-span-7">
          <!-- Section Tabs -->
          <div class="mb-5 flex flex-wrap gap-2 rounded-xl border border-white/10 bg-[#0a0a0a] p-1.5">
            <button
              v-for="tab in sections"
              :key="tab.id"
              type="button"
              @click="activeSection = tab.id"
              class="flex-1 rounded-lg px-3 py-2 text-xs font-bold whitespace-nowrap transition-all"
              :class="activeSection === tab.id ? 'bg-primary text-white shadow-md' : 'text-zinc-400 hover:bg-white/5 hover:text-white'"
            >
              {{ tab.label }}
            </button>
          </div>

          <div class="rounded-2xl border border-white/10 bg-[#0a0a0a]/95 p-5 sm:p-6 space-y-6">
            <!-- TAB 1: IDENTITY & STATUS -->
            <template v-if="activeSection === 'identity'">
              <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label class="mb-1.5 block text-xs font-bold text-zinc-300 uppercase">Display Name</label>
                  <input v-model="draft.displayName" maxlength="40" placeholder="Kuroto Watcher" class="w-full rounded-xl border border-white/10 bg-black/70 px-3.5 py-2.5 text-sm text-white focus:border-primary focus:outline-none">
                </div>
                <div>
                  <label class="mb-1.5 block text-xs font-bold text-zinc-300 uppercase">Pronouns</label>
                  <input v-model="draft.pronouns" maxlength="32" placeholder="he/him, she/her, they/them" class="w-full rounded-xl border border-white/10 bg-black/70 px-3.5 py-2.5 text-sm text-white focus:border-primary focus:outline-none">
                </div>
              </div>

              <div>
                <label class="mb-2 block text-xs font-bold text-zinc-300 uppercase">Online Presence</label>
                <div class="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  <button
                    v-for="st in STATUS_OPTIONS"
                    :key="st.id"
                    type="button"
                    @click="draft.status = st.id"
                    class="flex items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-all"
                    :class="draft.status === st.id ? 'border-primary bg-primary/15 text-white' : 'border-white/10 bg-black/50 text-zinc-300 hover:border-white/25'"
                  >
                    <span class="size-2.5 shrink-0 rounded-full" :style="{ backgroundColor: st.color }" />
                    <span class="text-xs font-semibold">{{ st.label }}</span>
                  </button>
                </div>
              </div>

              <div>
                <label class="mb-1.5 block text-xs font-bold text-zinc-300 uppercase">Custom Status Bubble</label>
                <div class="mb-2 flex flex-wrap gap-1.5">
                  <button
                    v-for="emoji in STATUS_EMOJIS"
                    :key="emoji"
                    type="button"
                    @click="draft.customStatusEmoji = emoji"
                    class="rounded-lg border px-2 py-1 text-sm transition-all"
                    :class="draft.customStatusEmoji === emoji ? 'border-primary bg-primary/20' : 'border-white/10 bg-black/50 hover:bg-white/10'"
                  >
                    {{ emoji }}
                  </button>
                </div>
                <div class="flex gap-2">
                  <input v-model="draft.customStatusEmoji" maxlength="12" class="w-16 rounded-xl border border-white/10 bg-black/70 px-3 py-2 text-center text-sm text-white focus:border-primary focus:outline-none">
                  <input v-model="draft.customStatusText" maxlength="80" placeholder="What are you watching today?" class="flex-1 rounded-xl border border-white/10 bg-black/70 px-3.5 py-2 text-sm text-white focus:border-primary focus:outline-none">
                </div>
              </div>

              <div>
                <label class="mb-1.5 block text-xs font-bold text-zinc-300 uppercase">About Me Bio</label>
                <textarea v-model="draft.bio" rows="3" maxlength="300" placeholder="Tell everyone your favorite anime, arcs, or manga..." class="w-full rounded-xl border border-white/10 bg-black/70 px-3.5 py-2.5 text-sm text-white focus:border-primary focus:outline-none" />
              </div>

              <div>
                <label class="mb-1.5 block text-xs font-bold text-zinc-300 uppercase">Favorite Quote (Optional)</label>
                <input v-model="draft.favoriteQuote" maxlength="120" placeholder="e.g. Whatever happens, happens." class="w-full rounded-xl border border-white/10 bg-black/70 px-3.5 py-2 text-sm text-white focus:border-primary focus:outline-none">
              </div>

              <div>
                <label class="mb-2 block text-xs font-bold text-zinc-300 uppercase">Favorite Genres (up to 6)</label>
                <div class="flex flex-wrap gap-1.5">
                  <button
                    v-for="g in GENRE_OPTIONS"
                    :key="g"
                    type="button"
                    @click="toggleGenre(g)"
                    class="rounded-lg border px-2.5 py-1 text-xs font-semibold transition-all"
                    :class="draft.favoriteGenres.includes(g) ? 'border-primary bg-primary/20 text-white' : 'border-white/10 bg-black/50 text-zinc-400 hover:text-white'"
                  >
                    {{ g }}
                  </button>
                </div>
              </div>
            </template>

            <!-- TAB 2: AVATAR & DECORATIONS -->
            <template v-else-if="activeSection === 'avatar'">
              <div>
                <div class="mb-2 flex items-center justify-between">
                  <label class="text-xs font-bold text-zinc-300 uppercase">Custom Avatar Image (Free Upload)</label>
                  <label class="cursor-pointer rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-primary/90">
                    Upload Image
                    <input type="file" accept="image/*" class="hidden" @change="onAvatarUpload">
                  </label>
                </div>
                <input v-model="draft.avatar" placeholder="Paste any https:// image URL or choose a preset below" class="w-full rounded-xl border border-white/10 bg-black/70 px-3.5 py-2 text-sm text-white focus:border-primary focus:outline-none">
              </div>

              <div>
                <label class="mb-2 block text-xs font-bold text-zinc-300 uppercase">Built-in Kuroto Avatars</label>
                <div class="grid grid-cols-3 gap-3 sm:grid-cols-5">
                  <button
                    v-for="av in PRESET_AVATARS"
                    :key="av.id"
                    type="button"
                    @click="draft.avatar = av.src"
                    class="flex flex-col items-center gap-1.5 rounded-xl border p-2.5 transition-all"
                    :class="draft.avatar === av.src ? 'border-primary bg-primary/15' : 'border-white/10 bg-black/50 hover:border-white/25'"
                  >
                    <img :src="av.src" :alt="av.name" class="size-12 rounded-full object-cover">
                    <span class="truncate text-[11px] font-medium text-zinc-300">{{ av.name }}</span>
                  </button>
                </div>
              </div>

              <div>
                <label class="mb-2 block text-xs font-bold text-zinc-300 uppercase">Avatar Decorations (Free Nitro Frames)</label>
                <div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <button
                    v-for="dec in AVATAR_DECORATIONS"
                    :key="dec.id"
                    type="button"
                    @click="draft.avatarDecoration = dec.id"
                    class="flex flex-col items-center gap-2 rounded-xl border p-3.5 text-center transition-all"
                    :class="draft.avatarDecoration === dec.id ? 'border-primary bg-primary/15' : 'border-white/10 bg-black/50 hover:border-white/25'"
                  >
                    <AvatarWithDecoration
                      :src="draft.avatar"
                      :decoration="dec.id"
                      :show-status="false"
                      size-class="size-12"
                    />
                    <div>
                      <div class="text-xs font-bold text-white">{{ dec.name }}</div>
                      <div class="text-[10px] text-zinc-400">{{ dec.desc }}</div>
                    </div>
                  </button>
                </div>
              </div>
            </template>

            <!-- TAB 3: BANNER & EFFECTS -->
            <template v-else-if="activeSection === 'banner'">
              <div>
                <div class="mb-2 flex items-center justify-between">
                  <label class="text-xs font-bold text-zinc-300 uppercase">Custom Profile Banner (Free Upload / GIF / URL)</label>
                  <div class="flex items-center gap-2">
                    <button v-if="draft.bannerUrl" type="button" @click="draft.bannerUrl = ''" class="rounded-lg border border-white/10 px-2.5 py-1 text-xs text-zinc-300 hover:bg-white/10">Clear Image</button>
                    <label class="cursor-pointer rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-primary/90">
                      Upload Banner
                      <input type="file" accept="image/*" class="hidden" @change="onBannerUpload">
                    </label>
                  </div>
                </div>
                <input v-model="draft.bannerUrl" placeholder="Paste any banner image/GIF URL or pick a preset below" class="w-full rounded-xl border border-white/10 bg-black/70 px-3.5 py-2 text-sm text-white focus:border-primary focus:outline-none">
              </div>

              <div>
                <label class="mb-2 block text-xs font-bold text-zinc-300 uppercase">Banner Presets</label>
                <div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <button
                    v-for="bn in PRESET_BANNERS"
                    :key="bn.id"
                    type="button"
                    @click="draft.bannerPreset = bn.id; draft.bannerUrl = ''"
                    class="overflow-hidden rounded-xl border text-left transition-all"
                    :class="!draft.bannerUrl && draft.bannerPreset === bn.id ? 'border-primary ring-1 ring-primary' : 'border-white/10 hover:border-white/25'"
                  >
                    <div class="h-12 w-full" :style="{ background: bn.style }" />
                    <div class="bg-black/80 px-2.5 py-1.5 text-[11px] font-semibold text-zinc-200">{{ bn.name }}</div>
                  </button>
                </div>
              </div>

              <div>
                <label class="mb-2 block text-xs font-bold text-zinc-300 uppercase">Animated Profile Effects (Free)</label>
                <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <button
                    v-for="ef in PROFILE_EFFECTS"
                    :key="ef.id"
                    type="button"
                    @click="draft.profileEffect = ef.id"
                    class="rounded-xl border px-3.5 py-2.5 text-left transition-all"
                    :class="draft.profileEffect === ef.id ? 'border-primary bg-primary/15' : 'border-white/10 bg-black/50 hover:border-white/25'"
                  >
                    <div class="text-xs font-bold text-white">{{ ef.name }}</div>
                    <div class="text-[11px] text-zinc-400">{{ ef.desc }}</div>
                  </button>
                </div>
              </div>

              <div>
                <label class="mb-2 block text-xs font-bold text-zinc-300 uppercase">Nameplate Style</label>
                <div class="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  <button
                    v-for="np in NAMEPLATE_STYLES"
                    :key="np.id"
                    type="button"
                    @click="draft.nameplateStyle = np.id"
                    class="rounded-xl border px-3 py-2 text-xs font-bold transition-all"
                    :class="draft.nameplateStyle === np.id ? 'border-primary bg-primary/15 text-white' : 'border-white/10 bg-black/50 text-zinc-300 hover:border-white/25'"
                  >
                    {{ np.name }}
                  </button>
                </div>
              </div>
            </template>

            <!-- TAB 4: THEME COLORS & BADGES -->
            <template v-else-if="activeSection === 'theme'">
              <div>
                <label class="mb-2 block text-xs font-bold text-zinc-300 uppercase">Dual Profile Theme Presets (Free Nitro Themes)</label>
                <div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <button
                    v-for="th in PROFILE_THEMES"
                    :key="th.id"
                    type="button"
                    @click="applyThemePreset(th)"
                    class="flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-all"
                    :class="draft.themeColors.primary === th.primary && draft.themeColors.accent === th.accent ? 'border-primary bg-primary/15' : 'border-white/10 bg-black/50 hover:border-white/25'"
                  >
                    <span class="size-6 shrink-0 rounded-full border border-white/20" :style="{ background: `linear-gradient(135deg, ${th.primary}, ${th.accent})` }" />
                    <span class="text-xs font-bold text-white">{{ th.name }}</span>
                  </button>
                </div>
              </div>

              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="mb-1.5 block text-xs font-bold text-zinc-300 uppercase">Primary Color</label>
                  <div class="flex items-center gap-2.5 rounded-xl border border-white/10 bg-black/70 px-3 py-2">
                    <input v-model="draft.themeColors.primary" type="color" class="h-7 w-10 cursor-pointer rounded border-0 bg-transparent p-0">
                    <span class="font-mono text-xs text-zinc-300">{{ draft.themeColors.primary }}</span>
                  </div>
                </div>
                <div>
                  <label class="mb-1.5 block text-xs font-bold text-zinc-300 uppercase">Accent Color</label>
                  <div class="flex items-center gap-2.5 rounded-xl border border-white/10 bg-black/70 px-3 py-2">
                    <input v-model="draft.themeColors.accent" type="color" class="h-7 w-10 cursor-pointer rounded border-0 bg-transparent p-0">
                    <span class="font-mono text-xs text-zinc-300">{{ draft.themeColors.accent }}</span>
                  </div>
                </div>
              </div>

              <div>
                <label class="mb-2 block text-xs font-bold text-zinc-300 uppercase">Profile Badges (Select Free Badges)</label>
                <div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    v-for="b in PROFILE_BADGES"
                    :key="b.id"
                    type="button"
                    @click="toggleBadge(b.id)"
                    class="flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-all"
                    :class="draft.badges.includes(b.id) ? 'border-primary bg-primary/15' : 'border-white/10 bg-black/50 hover:border-white/25'"
                  >
                    <div class="flex items-center gap-2.5">
                      <span class="inline-flex size-6 items-center justify-center rounded-md text-xs" :style="{ backgroundColor: `${b.color}25`, color: b.color }">{{ b.icon }}</span>
                      <span class="text-xs font-bold text-white">{{ b.label }}</span>
                    </div>
                    <span class="text-[11px] font-semibold" :class="draft.badges.includes(b.id) ? 'text-primary' : 'text-zinc-500'">
                      {{ draft.badges.includes(b.id) ? 'Equipped' : 'Equip' }}
                    </span>
                  </button>
                </div>
              </div>
            </template>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>
