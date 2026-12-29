<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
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
  CONTACT_PERKS_URL,
  canUsePerk,
  resizeImageFileToDataUrl
} from '~/composables/useProfile'
import { useAuth } from '~/composables/useAuth'

useHead({ title: 'Profile Customizer — Kuroto' })

const { profile, updateProfile, resetProfile } = useProfile()
const {
  localUser,
  localLoggedIn,
  userRole,
  isCreator,
  hasDevPerks,
  claimCreatorPerks,
  claimDevPerks,
  grantDevPerk,
  openLoginModal,
  init
} = useAuth()

const activeSection = ref('identity')
const saving = ref(false)
const saveBannerMsg = ref('')
const uploadError = ref('')

const creatorKeyInput = ref('')
const creatorTitleInput = ref('Website Creator')
const claimingCreator = ref(false)

const devKeyInput = ref('')
const devKeyTitleInput = ref('Fellow Developer')
const claimingDev = ref(false)

const devTargetUsername = ref('')
const devGrantRole = ref('dev')
const devGrantTitle = ref('Fellow Developer')
const grantingDev = ref(false)
const perkActionMsg = ref('')
const perkActionErr = ref('')

const sections = [
  { id: 'identity', label: 'Identity & Status' },
  { id: 'avatar', label: 'Avatar & Frames' },
  { id: 'banner', label: 'Banner & Effects' },
  { id: 'theme', label: 'Theme & Badges' },
  { id: 'perks', label: 'Creator & Dev Perks' }
]

const issuedGrants = computed(() => localUser.value?.issuedGrants || [])

const STATUS_EMOJIS = ['🍿', '🐰', '🐞', '💎', '🔥', '✨', '🌙', '🎧', '📖', '⚔️', '💜', '😴']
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

function applyWin98Mode() {
  draft.avatarDecoration = 'win98-bevel'
  draft.bannerPreset = 'win98-desktop'
  draft.bannerUrl = ''
  draft.profileEffect = 'win98-crt'
  draft.nameplateStyle = 'win98-pixel'
  draft.themeColors = { primary: '#008080', accent: '#000080' }
  if (!draft.badges.includes('win98-retro')) {
    draft.badges.unshift('win98-retro')
  }
  saveBannerMsg.value = 'Applied Retro Windows 98 theme! Click Save Profile to persist.'
  setTimeout(() => { saveBannerMsg.value = '' }, 2800)
}

function applyGiornoTheme() {
  draft.avatarDecoration = 'giorno-ladybug-halo'
  draft.bannerPreset = 'giorno-golden-wind'
  draft.bannerUrl = ''
  draft.profileEffect = 'giorno-menacing'
  draft.nameplateStyle = 'giorno-gold'
  draft.themeColors = { primary: '#eab308', accent: '#db2777' }
  if (!draft.badges.includes('giorno-gangstar')) {
    draft.badges.unshift('giorno-gangstar')
  }
  const preset = PRESET_AVATARS.find(a => a.id === 'giorno-crest')
  if (preset && (!draft.avatar || draft.avatar === '/avatar-fallback.svg')) {
    draft.avatar = preset.src
  }
  if (!draft.favoriteQuote) {
    draft.favoriteQuote = 'I, Giorno Giovanna, have a dream.'
  }
  saveBannerMsg.value = 'Applied Giorno Giovanna theme! Click Save Profile to persist.'
  setTimeout(() => { saveBannerMsg.value = '' }, 2800)
}

function applyJosukeTheme() {
  draft.avatarDecoration = 'josuke-diamond-frame'
  draft.bannerPreset = 'josuke-morioh'
  draft.bannerUrl = ''
  draft.profileEffect = 'josuke-dorara'
  draft.nameplateStyle = 'josuke-crazy-diamond'
  draft.themeColors = { primary: '#38bdf8', accent: '#f472b6' }
  if (!draft.badges.includes('josuke-diamond')) {
    draft.badges.unshift('josuke-diamond')
  }
  const preset = PRESET_AVATARS.find(a => a.id === 'josuke-crest')
  if (preset && (!draft.avatar || draft.avatar === '/avatar-fallback.svg')) {
    draft.avatar = preset.src
  }
  if (!draft.favoriteQuote) {
    draft.favoriteQuote = 'What the heck did you just say about my hair?!'
  }
  saveBannerMsg.value = 'Applied Josuke Higashikata theme! Click Save Profile to persist.'
  setTimeout(() => { saveBannerMsg.value = '' }, 2800)
}

function selectDecoration(dec) {
  if (!canUsePerk(dec.tier, userRole.value)) {
    activeSection.value = 'perks'
    perkActionErr.value = `"${dec.name}" requires ${dec.tier === 'creator' ? 'Creator' : 'Fellow Developer'} perks. Enter your code or contact for perks below.`
    return
  }
  draft.avatarDecoration = dec.id
}

function selectEffect(ef) {
  if (!canUsePerk(ef.tier, userRole.value)) {
    activeSection.value = 'perks'
    perkActionErr.value = `"${ef.name}" requires ${ef.tier === 'creator' ? 'Creator' : 'Fellow Developer'} perks. Enter your code or contact for perks below.`
    return
  }
  draft.profileEffect = ef.id
}

function selectNameplate(np) {
  if (!canUsePerk(np.tier, userRole.value)) {
    activeSection.value = 'perks'
    perkActionErr.value = `"${np.name}" requires ${np.tier === 'creator' ? 'Creator' : 'Fellow Developer'} perks.`
    return
  }
  draft.nameplateStyle = np.id
}

function toggleBadge(b) {
  if (!canUsePerk(b.tier, userRole.value)) {
    activeSection.value = 'perks'
    perkActionErr.value = `"${b.label}" badge requires ${b.tier === 'creator' ? 'Creator' : 'Fellow Developer'} perks.`
    return
  }
  const idx = draft.badges.indexOf(b.id)
  if (idx !== -1) {
    draft.badges.splice(idx, 1)
  } else {
    draft.badges.push(b.id)
  }
}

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

async function handleClaimCreator() {
  perkActionErr.value = ''
  perkActionMsg.value = ''
  if (!localLoggedIn.value) {
    openLoginModal()
    return
  }
  if (!creatorKeyInput.value.trim()) {
    perkActionErr.value = 'Enter your Creator Code first.'
    return
  }
  claimingCreator.value = true
  try {
    await claimCreatorPerks(creatorKeyInput.value.trim(), creatorTitleInput.value.trim() || 'Website Creator')
    creatorKeyInput.value = ''
    perkActionMsg.value = 'Creator Crown unlocked! You now have all Creator & Fellow Dev perks plus permission to grant perks to fellow devs.'
  } catch (err) {
    perkActionErr.value = err?.data?.statusMessage || err?.statusMessage || err?.message || 'Invalid Creator Code.'
  } finally {
    claimingCreator.value = false
  }
}

async function handleClaimDev() {
  perkActionErr.value = ''
  perkActionMsg.value = ''
  if (!localLoggedIn.value) {
    openLoginModal()
    return
  }
  if (!devKeyInput.value.trim()) {
    perkActionErr.value = 'Enter the Dev Code first.'
    return
  }
  claimingDev.value = true
  try {
    await claimDevPerks(devKeyInput.value.trim(), devKeyTitleInput.value.trim() || 'Fellow Developer')
    devKeyInput.value = ''
    perkActionMsg.value = 'Fellow Developer perks unlocked! Cyber Oni Horns, Matrix Cascade, Dev Hologram nameplate, and Dev badges are now yours.'
  } catch (err) {
    perkActionErr.value = err?.data?.statusMessage || err?.statusMessage || err?.message || 'Invalid Dev Code.'
  } finally {
    claimingDev.value = false
  }
}

async function handleGrantDev() {
  perkActionErr.value = ''
  perkActionMsg.value = ''
  if (!devTargetUsername.value.trim()) {
    perkActionErr.value = 'Enter a developer username.'
    return
  }
  grantingDev.value = true
  try {
    const res = await grantDevPerk({
      targetUsername: devTargetUsername.value.trim(),
      role: devGrantRole.value,
      devTitle: devGrantTitle.value.trim()
    })
    perkActionMsg.value = `Granted ${devGrantRole.value.toUpperCase()} perks to @${res.grant.username}${res.targetExists ? '' : ' (will auto-activate as soon as they register)'}!`
    devTargetUsername.value = ''
  } catch (err) {
    perkActionErr.value = err?.data?.statusMessage || err?.statusMessage || err?.message || 'Could not update perks.'
  } finally {
    grantingDev.value = false
  }
}

async function revokeGrant(username) {
  perkActionErr.value = ''
  perkActionMsg.value = ''
  try {
    await grantDevPerk({ targetUsername: username, role: 'member', devTitle: '' })
    perkActionMsg.value = `Revoked extra perks from @${username}.`
  } catch (err) {
    perkActionErr.value = err?.data?.statusMessage || err?.statusMessage || err?.message || 'Could not revoke perks.'
  }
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
  <main class="min-h-screen bg-[var(--background)] px-4 pt-24 pb-24 text-[var(--foreground)] sm:px-6 lg:px-8">
    <div class="mx-auto max-w-6xl">
      <!-- Top Studio Header -->
      <div class="apple-sheet mb-6 flex flex-wrap items-center justify-between gap-4 rounded-[24px] px-5 py-5">
        <div>
          <div class="flex flex-wrap items-center gap-2">
            <span class="rounded-full bg-primary/15 px-3 py-0.5 text-[11px] font-bold tracking-wider text-primary uppercase">
              Discord Nitro Perks — 100% Free
            </span>
            <span
              v-if="isCreator"
              class="rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-amber-700 dark:text-amber-300 uppercase"
            >
              👑 Creator Unlocked
            </span>
            <span
              v-else-if="hasDevPerks"
              class="rounded-full border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-cyan-700 dark:text-cyan-300 uppercase"
            >
              💻 Fellow Dev Unlocked
            </span>
          </div>
          <h1 class="mt-1.5 text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-3xl">Profile Customizer Studio</h1>
          <p class="mt-1 text-xs text-[var(--muted-foreground)] sm:text-sm">
            Customize your avatar frames, animated effects, Giorno &amp; Josuke themes, Retro Windows 98 theme, dual gradient themes, banner, custom status, and badges completely free.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            @click="applyGiornoTheme"
            class="apple-pill border-amber-500/40 bg-amber-500/12 px-3.5 py-2 text-xs font-bold text-amber-700 dark:text-amber-300 hover:bg-amber-500/20"
          >
            🐞 Giorno Giovanna
          </button>
          <button
            type="button"
            @click="applyJosukeTheme"
            class="apple-pill border-sky-500/40 bg-sky-500/12 px-3.5 py-2 text-xs font-bold text-sky-700 dark:text-sky-300 hover:bg-sky-500/20"
          >
            💎 Josuke Higashikata
          </button>
          <button
            type="button"
            @click="applyWin98Mode"
            class="apple-pill border-teal-500/35 bg-teal-500/12 px-3.5 py-2 text-xs font-bold text-teal-700 dark:text-teal-300 hover:bg-teal-500/20"
          >
            💾 Retro Windows 98
          </button>
          <a
            :href="CONTACT_PERKS_URL"
            target="_blank"
            rel="noopener noreferrer"
            class="apple-pill border-cyan-500/35 bg-cyan-500/10 px-4 py-2 text-xs font-bold text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20"
          >
            Contact for Perks ↗
          </a>
          <button
            v-if="!localLoggedIn"
            type="button"
            @click="openLoginModal()"
            class="apple-pill border-primary/40 bg-primary/10 px-4 py-2 text-xs font-bold text-primary hover:bg-primary/20"
          >
            Sign In to Sync Cloud
          </button>
          <button
            type="button"
            @click="handleReset"
            class="apple-btn-secondary rounded-full px-4 py-2 text-xs font-semibold"
          >
            Reset Defaults
          </button>
          <button
            type="button"
            @click="handleSave"
            :disabled="saving"
            class="apple-btn-primary rounded-full px-5 py-2 text-xs font-semibold disabled:opacity-50"
          >
            {{ saving ? 'Saving...' : 'Save Profile' }}
          </button>
        </div>
      </div>

      <div v-if="saveBannerMsg" class="mb-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/12 px-4 py-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
        {{ saveBannerMsg }}
      </div>
      <div v-if="uploadError" class="mb-4 rounded-2xl border border-red-500/30 bg-red-500/12 px-4 py-2.5 text-xs font-semibold text-red-600 dark:text-red-300">
        {{ uploadError }}
      </div>

      <div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <!-- Left Sticky Card Preview -->
        <div class="lg:col-span-5">
          <div class="lg:sticky lg:top-24 space-y-3">
            <div class="text-xs font-bold tracking-wider text-[var(--muted-foreground)] uppercase">Live Profile Card Preview</div>
            <DiscordProfileCard :override-profile="draft" show-stats />
          </div>
        </div>

        <!-- Right Studio Controls -->
        <div class="lg:col-span-7">
          <!-- Apple Segmented Section Tabs -->
          <div class="apple-segmented mb-5 flex flex-wrap gap-1 w-full rounded-2xl p-1">
            <button
              v-for="tab in sections"
              :key="tab.id"
              type="button"
              @click="activeSection = tab.id"
              class="apple-segment flex-1 whitespace-nowrap"
              :class="{ 'is-active': activeSection === tab.id }"
            >
              {{ tab.label }}
            </button>
          </div>

          <div class="apple-sheet rounded-[24px] p-5 sm:p-6 space-y-6">
            <!-- TAB 1: IDENTITY & STATUS -->
            <template v-if="activeSection === 'identity'">
              <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label class="mb-1.5 block text-xs font-bold text-[var(--muted-foreground)] uppercase">Display Name</label>
                  <input v-model="draft.displayName" maxlength="40" placeholder="Kuroto Watcher" class="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm">
                </div>
                <div>
                  <label class="mb-1.5 block text-xs font-bold text-[var(--muted-foreground)] uppercase">Pronouns</label>
                  <input v-model="draft.pronouns" maxlength="32" placeholder="he/him, she/her, they/them" class="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm">
                </div>
              </div>

              <div>
                <label class="mb-2 block text-xs font-bold text-[var(--muted-foreground)] uppercase">Online Presence</label>
                <div class="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  <button
                    v-for="st in STATUS_OPTIONS"
                    :key="st.id"
                    type="button"
                    @click="draft.status = st.id"
                    class="flex items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-all"
                    :class="draft.status === st.id ? 'border-primary bg-primary/12 text-[var(--foreground)] ring-1 ring-primary/30' : 'border-[var(--border)] bg-[var(--apple-surface-subtle)] text-[var(--muted-foreground)] hover:bg-[var(--apple-fill)]'"
                  >
                    <span class="size-2.5 shrink-0 rounded-full" :style="{ backgroundColor: st.color }" />
                    <span class="text-xs font-semibold">{{ st.label }}</span>
                  </button>
                </div>
              </div>

              <div>
                <label class="mb-1.5 block text-xs font-bold text-[var(--muted-foreground)] uppercase">Custom Status Bubble</label>
                <div class="mb-2 flex flex-wrap gap-1.5">
                  <button
                    v-for="emoji in STATUS_EMOJIS"
                    :key="emoji"
                    type="button"
                    @click="draft.customStatusEmoji = emoji"
                    class="rounded-xl border px-2.5 py-1 text-sm transition-all"
                    :class="draft.customStatusEmoji === emoji ? 'border-primary bg-primary/15' : 'border-[var(--border)] bg-[var(--apple-fill)] hover:bg-[var(--apple-fill-hover)]'"
                  >
                    {{ emoji }}
                  </button>
                </div>
                <div class="flex gap-2">
                  <input v-model="draft.customStatusEmoji" maxlength="12" class="apple-input w-16 rounded-xl px-3 py-2 text-center text-sm">
                  <input v-model="draft.customStatusText" maxlength="80" placeholder="What are you watching today?" class="apple-input flex-1 rounded-xl px-3.5 py-2 text-sm">
                </div>
              </div>

              <div>
                <label class="mb-1.5 block text-xs font-bold text-[var(--muted-foreground)] uppercase">About Me Bio</label>
                <textarea v-model="draft.bio" rows="3" maxlength="300" placeholder="Tell everyone your favorite anime, arcs, or manga..." class="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm" />
              </div>

              <div>
                <label class="mb-1.5 block text-xs font-bold text-[var(--muted-foreground)] uppercase">Favorite Quote (Optional)</label>
                <input v-model="draft.favoriteQuote" maxlength="120" placeholder="e.g. Whatever happens, happens." class="apple-input w-full rounded-xl px-3.5 py-2 text-sm">
              </div>

              <div>
                <label class="mb-2 block text-xs font-bold text-[var(--muted-foreground)] uppercase">Favorite Genres (up to 6)</label>
                <div class="flex flex-wrap gap-1.5">
                  <button
                    v-for="g in GENRE_OPTIONS"
                    :key="g"
                    type="button"
                    @click="toggleGenre(g)"
                    class="rounded-full border px-3 py-1 text-xs font-semibold transition-all"
                    :class="draft.favoriteGenres.includes(g) ? 'border-primary bg-primary text-white' : 'border-[var(--border)] bg-[var(--apple-fill)] text-[var(--foreground)] hover:bg-[var(--apple-fill-hover)]'"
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
                  <label class="text-xs font-bold text-[var(--muted-foreground)] uppercase">Custom Avatar Image (Free Upload)</label>
                  <label class="apple-btn-primary cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold">
                    Upload Image
                    <input type="file" accept="image/*" class="hidden" @change="onAvatarUpload">
                  </label>
                </div>
                <input v-model="draft.avatar" placeholder="Paste any https:// image URL or choose a preset below" class="apple-input w-full rounded-xl px-3.5 py-2 text-sm">
              </div>

              <div>
                <label class="mb-2 block text-xs font-bold text-[var(--muted-foreground)] uppercase">Built-in Kuroto Avatars</label>
                <div class="grid grid-cols-3 gap-3 sm:grid-cols-5">
                  <button
                    v-for="av in PRESET_AVATARS"
                    :key="av.id"
                    type="button"
                    @click="draft.avatar = av.src"
                    class="flex flex-col items-center gap-1.5 rounded-2xl border p-2.5 transition-all"
                    :class="draft.avatar === av.src ? 'border-primary bg-primary/12 ring-1 ring-primary/30' : 'border-[var(--border)] bg-[var(--apple-surface-subtle)] hover:bg-[var(--apple-fill)]'"
                  >
                    <img :src="av.src" :alt="av.name" class="size-12 rounded-full object-cover">
                    <span class="truncate text-[11px] font-medium text-[var(--foreground)]">{{ av.name }}</span>
                  </button>
                </div>
              </div>

              <div>
                <label class="mb-2 block text-xs font-bold text-[var(--muted-foreground)] uppercase">Avatar Decorations (Free + Creator / Dev Perks)</label>
                <div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <button
                    v-for="dec in AVATAR_DECORATIONS"
                    :key="dec.id"
                    type="button"
                    @click="selectDecoration(dec)"
                    class="relative flex flex-col items-center gap-2 rounded-2xl border p-3.5 text-center transition-all"
                    :class="[
                      draft.avatarDecoration === dec.id ? 'border-primary bg-primary/12 ring-1 ring-primary/30' : 'border-[var(--border)] bg-[var(--apple-surface-subtle)] hover:bg-[var(--apple-fill)]',
                      !canUsePerk(dec.tier, userRole) ? 'opacity-70' : ''
                    ]"
                  >
                    <span
                      v-if="dec.tier !== 'free'"
                      class="absolute top-2 right-2 rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase"
                      :class="dec.tier === 'creator' ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300' : 'bg-cyan-500/20 text-cyan-700 dark:text-cyan-300'"
                    >
                      {{ canUsePerk(dec.tier, userRole) ? dec.tier : `🔒 ${dec.tier}` }}
                    </span>
                    <AvatarWithDecoration
                      :src="draft.avatar"
                      :decoration="dec.id"
                      :show-status="false"
                      size-class="size-12"
                    />
                    <div>
                      <div class="text-xs font-bold text-[var(--foreground)]">{{ dec.name }}</div>
                      <div class="text-[10px] text-[var(--muted-foreground)]">{{ dec.desc }}</div>
                    </div>
                  </button>
                </div>
              </div>
            </template>

            <!-- TAB 3: BANNER & EFFECTS -->
            <template v-else-if="activeSection === 'banner'">
              <div>
                <div class="mb-2 flex items-center justify-between">
                  <label class="text-xs font-bold text-[var(--muted-foreground)] uppercase">Custom Profile Banner (Free Upload / GIF / URL)</label>
                  <div class="flex items-center gap-2">
                    <button v-if="draft.bannerUrl" type="button" @click="draft.bannerUrl = ''" class="apple-btn-secondary rounded-full px-3 py-1 text-xs">Clear Image</button>
                    <label class="apple-btn-primary cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold">
                      Upload Banner
                      <input type="file" accept="image/*" class="hidden" @change="onBannerUpload">
                    </label>
                  </div>
                </div>
                <input v-model="draft.bannerUrl" placeholder="Paste any banner image/GIF URL or pick a preset below" class="apple-input w-full rounded-xl px-3.5 py-2 text-sm">
              </div>

              <div>
                <label class="mb-2 block text-xs font-bold text-[var(--muted-foreground)] uppercase">Banner Presets</label>
                <div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <button
                    v-for="bn in PRESET_BANNERS"
                    :key="bn.id"
                    type="button"
                    @click="draft.bannerPreset = bn.id; draft.bannerUrl = ''"
                    class="overflow-hidden rounded-2xl border text-left transition-all"
                    :class="!draft.bannerUrl && draft.bannerPreset === bn.id ? 'border-primary ring-2 ring-primary/30' : 'border-[var(--border)] hover:opacity-90'"
                  >
                    <div class="h-12 w-full" :style="{ background: bn.style }" />
                    <div class="bg-[var(--apple-surface)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--foreground)]">{{ bn.name }}</div>
                  </button>
                </div>
              </div>

              <div>
                <label class="mb-2 block text-xs font-bold text-[var(--muted-foreground)] uppercase">Animated Profile Effects</label>
                <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <button
                    v-for="ef in PROFILE_EFFECTS"
                    :key="ef.id"
                    type="button"
                    @click="selectEffect(ef)"
                    class="rounded-2xl border px-3.5 py-2.5 text-left transition-all"
                    :class="[
                      draft.profileEffect === ef.id ? 'border-primary bg-primary/12 ring-1 ring-primary/30' : 'border-[var(--border)] bg-[var(--apple-surface-subtle)] hover:bg-[var(--apple-fill)]',
                      !canUsePerk(ef.tier, userRole) ? 'opacity-70' : ''
                    ]"
                  >
                    <div class="flex items-center justify-between gap-2">
                      <span class="text-xs font-bold text-[var(--foreground)]">{{ ef.name }}</span>
                      <span
                        v-if="ef.tier !== 'free'"
                        class="rounded-full px-2 py-0.5 text-[9px] font-bold uppercase"
                        :class="ef.tier === 'creator' ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300' : 'bg-cyan-500/20 text-cyan-700 dark:text-cyan-300'"
                      >
                        {{ canUsePerk(ef.tier, userRole) ? ef.tier : `🔒 ${ef.tier}` }}
                      </span>
                    </div>
                    <div class="text-[11px] text-[var(--muted-foreground)]">{{ ef.desc }}</div>
                  </button>
                </div>
              </div>

              <div>
                <label class="mb-2 block text-xs font-bold text-[var(--muted-foreground)] uppercase">Nameplate Style</label>
                <div class="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  <button
                    v-for="np in NAMEPLATE_STYLES"
                    :key="np.id"
                    type="button"
                    @click="selectNameplate(np)"
                    class="rounded-2xl border px-3 py-2 text-xs font-bold transition-all"
                    :class="[
                      draft.nameplateStyle === np.id ? 'border-primary bg-primary/12 text-[var(--foreground)] ring-1 ring-primary/30' : 'border-[var(--border)] bg-[var(--apple-surface-subtle)] text-[var(--muted-foreground)] hover:bg-[var(--apple-fill)]',
                      !canUsePerk(np.tier, userRole) ? 'opacity-70' : ''
                    ]"
                  >
                    <span>{{ np.name }}</span>
                    <span v-if="np.tier !== 'free'" class="ml-1 text-[10px]" :class="np.tier === 'creator' ? 'text-amber-600 dark:text-amber-300' : 'text-cyan-700 dark:text-cyan-300'">
                      ({{ canUsePerk(np.tier, userRole) ? np.tier : `🔒 ${np.tier}` }})
                    </span>
                  </button>
                </div>
              </div>
            </template>

            <!-- TAB 4: THEME COLORS & BADGES -->
            <template v-else-if="activeSection === 'theme'">
              <div>
                <label class="mb-2 block text-xs font-bold text-[var(--muted-foreground)] uppercase">Dual Profile Theme Presets (Free Nitro Themes)</label>
                <div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <button
                    v-for="th in PROFILE_THEMES"
                    :key="th.id"
                    type="button"
                    @click="applyThemePreset(th)"
                    class="flex items-center gap-2.5 rounded-2xl border px-3 py-2.5 text-left transition-all"
                    :class="draft.themeColors.primary === th.primary && draft.themeColors.accent === th.accent ? 'border-primary bg-primary/12 ring-1 ring-primary/30' : 'border-[var(--border)] bg-[var(--apple-surface-subtle)] hover:bg-[var(--apple-fill)]'"
                  >
                    <span class="size-6 shrink-0 rounded-full border border-black/15 dark:border-white/20" :style="{ background: `linear-gradient(135deg, ${th.primary}, ${th.accent})` }" />
                    <span class="text-xs font-bold text-[var(--foreground)]">{{ th.name }}</span>
                  </button>
                </div>
              </div>

              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="mb-1.5 block text-xs font-bold text-[var(--muted-foreground)] uppercase">Primary Color</label>
                  <div class="apple-inset flex items-center gap-2.5 rounded-xl px-3 py-2">
                    <input v-model="draft.themeColors.primary" type="color" class="h-7 w-10 cursor-pointer rounded border-0 bg-transparent p-0">
                    <span class="font-mono text-xs text-[var(--foreground)]">{{ draft.themeColors.primary }}</span>
                  </div>
                </div>
                <div>
                  <label class="mb-1.5 block text-xs font-bold text-[var(--muted-foreground)] uppercase">Accent Color</label>
                  <div class="apple-inset flex items-center gap-2.5 rounded-xl px-3 py-2">
                    <input v-model="draft.themeColors.accent" type="color" class="h-7 w-10 cursor-pointer rounded border-0 bg-transparent p-0">
                    <span class="font-mono text-xs text-[var(--foreground)]">{{ draft.themeColors.accent }}</span>
                  </div>
                </div>
              </div>

              <div>
                <label class="mb-2 block text-xs font-bold text-[var(--muted-foreground)] uppercase">Profile Badges (Free + Creator / Dev Perks)</label>
                <div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    v-for="b in PROFILE_BADGES"
                    :key="b.id"
                    type="button"
                    @click="toggleBadge(b)"
                    class="flex items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left transition-all"
                    :class="[
                      draft.badges.includes(b.id) ? 'border-primary bg-primary/12 ring-1 ring-primary/30' : 'border-[var(--border)] bg-[var(--apple-surface-subtle)] hover:bg-[var(--apple-fill)]',
                      !canUsePerk(b.tier, userRole) ? 'opacity-70' : ''
                    ]"
                  >
                    <div class="flex items-center gap-2.5">
                      <span class="inline-flex size-6 items-center justify-center rounded-md text-xs" :style="{ backgroundColor: `${b.color}25`, color: b.color }">{{ b.icon }}</span>
                      <div>
                        <div class="text-xs font-bold text-[var(--foreground)]">{{ b.label }}</div>
                        <div v-if="b.tier !== 'free'" class="text-[10px] font-semibold uppercase" :class="b.tier === 'creator' ? 'text-amber-600 dark:text-amber-300' : 'text-cyan-700 dark:text-cyan-300'">
                          {{ b.tier }} exclusive
                        </div>
                      </div>
                    </div>
                    <span class="text-[11px] font-semibold" :class="draft.badges.includes(b.id) ? 'text-primary' : 'text-[var(--muted-foreground)]'">
                      {{ !canUsePerk(b.tier, userRole) ? '🔒 Locked' : (draft.badges.includes(b.id) ? 'Equipped' : 'Equip') }}
                    </span>
                  </button>
                </div>
              </div>
            </template>

            <!-- TAB 5: CREATOR & FELLOW DEV PERKS -->
            <template v-else-if="activeSection === 'perks'">
              <div class="rounded-2xl border border-cyan-500/30 bg-cyan-500/10 p-4">
                <div class="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 class="text-sm font-bold text-[var(--foreground)]">Want Fellow Developer Perks?</h3>
                    <p class="mt-0.5 text-xs text-[var(--muted-foreground)]">
                      Fellow developers &amp; contributors can contact the Kuroto creator directly for the Dev Code to unlock Dev frames, Matrix Cascade effects, custom dev titles, and badges.
                    </p>
                  </div>
                  <a
                    :href="CONTACT_PERKS_URL"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex items-center gap-1.5 rounded-full bg-cyan-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-cyan-500"
                  >
                    Contact for Perks ↗
                  </a>
                </div>
                <p class="mt-2 font-mono text-[11px] text-cyan-700 dark:text-cyan-300">{{ CONTACT_PERKS_URL }}</p>
              </div>

              <div v-if="perkActionMsg" class="rounded-2xl border border-emerald-500/30 bg-emerald-500/12 px-4 py-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                {{ perkActionMsg }}
              </div>
              <div v-if="perkActionErr" class="rounded-2xl border border-red-500/30 bg-red-500/12 px-4 py-2.5 text-xs font-semibold text-red-600 dark:text-red-300">
                {{ perkActionErr }}
              </div>

              <!-- Claim Dev Code Box -->
              <div v-if="!hasDevPerks" class="rounded-2xl border border-cyan-500/30 bg-cyan-500/5 p-4 space-y-3">
                <div>
                  <h3 class="text-sm font-bold text-cyan-700 dark:text-cyan-300">💻 Fellow Developer Code</h3>
                  <p class="mt-0.5 text-xs text-[var(--muted-foreground)]">
                    Got a Dev Code from the Kuroto Creator? Sign in and enter it here to unlock Fellow Dev frames, Matrix Crimson Cascade, Reactor Overclock, and Dev badges.
                  </p>
                </div>
                <div v-if="!localLoggedIn">
                  <button type="button" @click="openLoginModal()" class="apple-btn-primary rounded-full px-4 py-2 text-xs font-semibold">
                    Sign In with Kuroto Account First
                  </button>
                </div>
                <div v-else class="space-y-2.5">
                  <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <input v-model="devKeyInput" type="password" placeholder="Enter Dev Code" class="apple-input rounded-xl px-3.5 py-2 text-sm">
                    <input v-model="devKeyTitleInput" maxlength="40" placeholder="Custom Dev Title (e.g. Fellow Developer)" class="apple-input rounded-xl px-3.5 py-2 text-sm">
                  </div>
                  <button
                    type="button"
                    @click="handleClaimDev"
                    :disabled="claimingDev"
                    class="rounded-full bg-cyan-600 px-5 py-2 text-xs font-bold text-white transition-colors hover:bg-cyan-500 disabled:opacity-50"
                  >
                    {{ claimingDev ? 'Verifying...' : 'Unlock Dev Perks' }}
                  </button>
                </div>
              </div>

              <!-- Claim Creator Code Box -->
              <div v-if="!isCreator" class="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4 space-y-3">
                <div>
                  <h3 class="text-sm font-bold text-amber-700 dark:text-amber-300">👑 Website Creator Code</h3>
                  <p class="mt-0.5 text-xs text-[var(--muted-foreground)]">
                    If you are the creator of Kuroto, sign in with your account and enter the Creator Code to permanently unlock all Creator Perks and grant perks to fellow devs.
                  </p>
                </div>
                <div v-if="!localLoggedIn">
                  <button type="button" @click="openLoginModal()" class="apple-btn-primary rounded-full px-4 py-2 text-xs font-semibold">
                    Sign In with Kuroto Account First
                  </button>
                </div>
                <div v-else class="space-y-2.5">
                  <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <input v-model="creatorKeyInput" type="password" placeholder="Enter Creator Code" class="apple-input rounded-xl px-3.5 py-2 text-sm">
                    <input v-model="creatorTitleInput" maxlength="40" placeholder="Custom Title (e.g. Website Creator)" class="apple-input rounded-xl px-3.5 py-2 text-sm">
                  </div>
                  <button
                    type="button"
                    @click="handleClaimCreator"
                    :disabled="claimingCreator"
                    class="rounded-full bg-amber-500 px-5 py-2 text-xs font-bold text-black transition-colors hover:bg-amber-400 disabled:opacity-50"
                  >
                    {{ claimingCreator ? 'Verifying...' : 'Unlock Creator Perks' }}
                  </button>
                </div>
              </div>

              <!-- Creator Control Panel -->
              <div v-else class="apple-inset rounded-2xl border-amber-500/30 p-4 space-y-4">
                <div>
                  <h3 class="text-sm font-bold text-amber-700 dark:text-amber-300">👑 Grant Perks to Fellow Developers</h3>
                  <p class="mt-0.5 text-xs text-[var(--muted-foreground)]">
                    Share the Dev Code with fellow devs OR enter any username below to grant or update their exclusive Dev/Co-Creator perks directly.
                  </p>
                </div>

                <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  <input v-model="devTargetUsername" placeholder="Dev username (e.g. yuki_dev)" class="apple-input rounded-xl px-3.5 py-2 text-sm">
                  <select v-model="devGrantRole" class="apple-input rounded-xl px-3 py-2 text-sm">
                    <option value="dev">Fellow Dev Perks</option>
                    <option value="creator">Co-Creator Perks</option>
                  </select>
                  <input v-model="devGrantTitle" maxlength="40" placeholder="Dev Title (e.g. Core Dev)" class="apple-input rounded-xl px-3.5 py-2 text-sm">
                </div>

                <button
                  type="button"
                  @click="handleGrantDev"
                  :disabled="grantingDev"
                  class="apple-btn-primary rounded-full px-5 py-2 text-xs font-semibold disabled:opacity-50"
                >
                  {{ grantingDev ? 'Updating...' : 'Grant Perks' }}
                </button>

                <div v-if="issuedGrants.length" class="border-t border-[var(--border)] pt-3">
                  <div class="mb-2 text-[11px] font-bold tracking-wider text-[var(--muted-foreground)] uppercase">Granted Developers ({{ issuedGrants.length }})</div>
                  <div class="space-y-2">
                    <div
                      v-for="item in issuedGrants"
                      :key="item.username"
                      class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--apple-fill)] px-3.5 py-2"
                    >
                      <div class="flex items-center gap-2">
                        <span class="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase" :class="item.role === 'creator' ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300' : 'bg-cyan-500/20 text-cyan-700 dark:text-cyan-300'">
                          {{ item.role }}
                        </span>
                        <span class="text-xs font-bold text-[var(--foreground)]">@{{ item.username }}</span>
                        <span v-if="item.devTitle" class="text-xs text-[var(--muted-foreground)]">· {{ item.devTitle }}</span>
                      </div>
                      <button type="button" @click="revokeGrant(item.username)" class="rounded-full border border-red-500/30 bg-red-500/10 px-3 py-1 text-[11px] font-semibold text-red-500 hover:bg-red-500/20">
                        Revoke
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </template>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>
