<script setup>
import { computed } from 'vue'
import AvatarWithDecoration from '~/components/AvatarWithDecoration.vue'
import {
  useProfile,
  PRESET_BANNERS,
  PROFILE_BADGES,
  STATUS_OPTIONS,
  CONTACT_PERKS_URL
} from '~/composables/useProfile'
import { useAuth } from '~/composables/useAuth'
import { useWatchlist } from '~/composables/useWatchlist'
import { useProgressSync } from '~/composables/useProgressSync'

const props = defineProps({
  overrideProfile: { type: Object, default: null },
  compact: { type: Boolean, default: false },
  showStats: { type: Boolean, default: true },
  showEditButton: { type: Boolean, default: false }
})

const { profile: storedProfile, effectiveName, effectiveHandle, effectiveAvatar } = useProfile()
const { user, localUser, localLoggedIn, anilistConnected, userRole } = useAuth()
const { entries } = useWatchlist()
const { getLocalData } = useProgressSync()

const p = computed(() => props.overrideProfile || storedProfile.value)

const isWin98Mode = computed(
  () => p.value.bannerPreset === 'win98-desktop' || p.value.nameplateStyle === 'win98-pixel' || p.value.avatarDecoration === 'win98-bevel'
)
const isGiornoMode = computed(
  () => p.value.bannerPreset === 'giorno-golden-wind' || p.value.nameplateStyle === 'giorno-gold' || p.value.avatarDecoration === 'giorno-ladybug-halo'
)
const isJosukeMode = computed(
  () => p.value.bannerPreset === 'josuke-morioh' || p.value.nameplateStyle === 'josuke-crazy-diamond' || p.value.avatarDecoration === 'josuke-diamond-frame'
)

const displayName = computed(() => p.value.displayName?.trim() || effectiveName.value)
const handle = computed(() => effectiveHandle.value)
const avatarSrc = computed(() => {
  if (p.value.avatar && p.value.avatar !== '/avatar-fallback.svg') return p.value.avatar
  return effectiveAvatar.value
})

const statusMeta = computed(() => STATUS_OPTIONS.find(s => s.id === p.value.status) || STATUS_OPTIONS[1])

const bannerStyle = computed(() => {
  if (p.value.bannerUrl) {
    return `url("${p.value.bannerUrl}") center / cover no-repeat`
  }
  const preset = PRESET_BANNERS.find(b => b.id === p.value.bannerPreset) || PRESET_BANNERS[0]
  return preset.style
})

const primaryColor = computed(() => p.value.themeColors?.primary || '#dc2626')
const accentColor = computed(() => p.value.themeColors?.accent || '#18181b')

const activeBadges = computed(() => {
  const ids = Array.isArray(p.value.badges) ? p.value.badges : []
  return ids.map(id => PROFILE_BADGES.find(b => b.id === id)).filter(Boolean)
})

const rolePill = computed(() => {
  if (userRole.value === 'creator') {
    return {
      label: `👑 ${localUser.value?.devTitle || 'Website Creator'}`,
      cls: 'border-amber-400/60 bg-amber-500/20 text-amber-300'
    }
  }
  if (userRole.value === 'dev') {
    return {
      label: `💻 ${localUser.value?.devTitle || 'Fellow Developer'}`,
      cls: 'border-cyan-400/60 bg-cyan-500/20 text-cyan-300'
    }
  }
  return null
})

const stats = computed(() => {
  if (!props.showStats) return { tracked: 0, inProgress: 0, badgesCount: 0 }
  const wlCount = Object.keys(entries.value || {}).length
  let progCount = 0
  if (import.meta.client) {
    try {
      progCount = Object.keys(getLocalData() || {}).length
    } catch {}
  }
  return {
    tracked: wlCount || progCount,
    inProgress: progCount,
    badgesCount: activeBadges.value.length
  }
})

const memberSinceLabel = computed(() => {
  const ts = user.value?.createdAt
  if (!ts) return 'Free Nitro Edition'
  return new Date(ts * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
})

const outerGradient = computed(() => {
  if (isWin98Mode.value) return '#c0c0c0'
  if (isGiornoMode.value) return 'linear-gradient(145deg, #fde047, #eab308, #db2777, #3b0764)'
  if (isJosukeMode.value) return 'linear-gradient(145deg, #7dd3fc, #38bdf8, #f472b6, #312e81)'
  if (userRole.value === 'creator') {
    return `linear-gradient(145deg, #fbbf24, ${primaryColor.value}, #ef4444, ${accentColor.value})`
  }
  if (userRole.value === 'dev') {
    return `linear-gradient(145deg, #22d3ee, ${primaryColor.value}, ${accentColor.value})`
  }
  return `linear-gradient(155deg, ${primaryColor.value}, ${accentColor.value}, #09090b)`
})

const nameplateClass = computed(() => {
  if (p.value.nameplateStyle === 'win98-pixel') return 'font-mono tracking-normal text-white'
  if (p.value.nameplateStyle === 'cyber-tag') return 'font-mono uppercase tracking-wider text-white'
  if (
    p.value.nameplateStyle === 'gradient-shift' ||
    p.value.nameplateStyle === 'creator-royal' ||
    p.value.nameplateStyle === 'dev-hologram' ||
    p.value.nameplateStyle === 'giorno-gold' ||
    p.value.nameplateStyle === 'josuke-crazy-diamond'
  ) {
    return 'bg-clip-text text-transparent'
  }
  return 'text-white'
})

const nameplateStyle = computed(() => {
  if (p.value.nameplateStyle === 'crimson-glow') {
    return { textShadow: `0 0 14px ${primaryColor.value}` }
  }
  if (p.value.nameplateStyle === 'giorno-gold') {
    return {
      backgroundImage: 'linear-gradient(90deg, #fef08a, #facc15, #f472b6, #fde047)',
      textShadow: '0 0 14px rgba(250,204,21,0.3)'
    }
  }
  if (p.value.nameplateStyle === 'josuke-crazy-diamond') {
    return {
      backgroundImage: 'linear-gradient(90deg, #bae6fd, #38bdf8, #ffffff, #f472b6)',
      textShadow: '0 0 14px rgba(56,189,248,0.32)'
    }
  }
  if (p.value.nameplateStyle === 'gradient-shift') {
    return { backgroundImage: `linear-gradient(90deg, #ffffff, ${primaryColor.value}, #f472b6)` }
  }
  if (p.value.nameplateStyle === 'dev-hologram') {
    return { backgroundImage: 'linear-gradient(90deg, #67e8f9, #ffffff, #f87171)' }
  }
  if (p.value.nameplateStyle === 'creator-royal') {
    return { backgroundImage: 'linear-gradient(90deg, #fde68a, #fbbf24, #ef4444)', textShadow: '0 0 18px rgba(251,191,36,0.35)' }
  }
  return {}
})
</script>

<template>
  <div
    class="relative overflow-hidden shadow-2xl transition-all duration-300"
    :class="isWin98Mode ? 'rounded-none p-[3px]' : 'rounded-2xl p-[3px]'"
    :style="{
      background: outerGradient,
      borderTop: isWin98Mode ? '2px solid #ffffff' : undefined,
      borderLeft: isWin98Mode ? '2px solid #ffffff' : undefined,
      borderRight: isWin98Mode ? '2px solid #404040' : undefined,
      borderBottom: isWin98Mode ? '2px solid #404040' : undefined
    }"
  >
    <!-- Windows 98 Titlebar -->
    <div
      v-if="isWin98Mode"
      class="flex items-center justify-between px-2 py-1 text-[11px] font-bold text-white select-none"
      style="background: linear-gradient(90deg, #000080, #1084d0);"
    >
      <div class="flex items-center gap-1.5 truncate">
        <span>💾</span>
        <span class="font-mono truncate">{{ displayName }} — Kuroto98.exe</span>
      </div>
      <div class="flex items-center gap-1 shrink-0 text-[10px] font-bold text-black">
        <span class="inline-flex h-4 w-4 items-center justify-center bg-[#c0c0c0]" style="border-top:1px solid #fff;border-left:1px solid #fff;border-right:1px solid #404040;border-bottom:1px solid #404040;">_</span>
        <span class="inline-flex h-4 w-4 items-center justify-center bg-[#c0c0c0]" style="border-top:1px solid #fff;border-left:1px solid #fff;border-right:1px solid #404040;border-bottom:1px solid #404040;">□</span>
        <span class="inline-flex h-4 w-4 items-center justify-center bg-[#c0c0c0]" style="border-top:1px solid #fff;border-left:1px solid #fff;border-right:1px solid #404040;border-bottom:1px solid #404040;">×</span>
      </div>
    </div>

    <!-- Giorno Ribbon -->
    <div
      v-else-if="isGiornoMode"
      class="flex items-center justify-between px-3 py-1 text-[10px] font-extrabold tracking-widest uppercase select-none text-amber-100"
      style="background: linear-gradient(90deg, #3b0764, #9d174d, #ca8a04);"
    >
      <span class="truncate">🐞 Golden Experience • Vento Aureo</span>
      <span class="font-black text-yellow-200">ゴゴゴ</span>
    </div>

    <!-- Josuke Ribbon -->
    <div
      v-else-if="isJosukeMode"
      class="flex items-center justify-between px-3 py-1 text-[10px] font-extrabold tracking-widest uppercase select-none text-sky-100"
      style="background: linear-gradient(90deg, #1e1b4b, #0284c7, #db2777);"
    >
      <span class="truncate">💎 Crazy Diamond • Morioh</span>
      <span class="font-black text-pink-200">ドドド</span>
    </div>

    <div
      class="relative overflow-hidden bg-[#09090b]/95 text-white"
      :class="isWin98Mode ? 'rounded-none' : 'rounded-[13px]'"
      :style="{
        backgroundImage: `linear-gradient(180deg, ${primaryColor}22 0%, ${accentColor}30 45%, rgba(9,9,11,0.96) 100%)`
      }"
    >
      <!-- Profile Effect Overlays -->
      <div v-if="p.profileEffect === 'crimson-embers' || p.profileEffect === 'creator-domain-expansion'" aria-hidden="true" class="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        <span v-for="i in (p.profileEffect === 'creator-domain-expansion' ? 18 : 12)" :key="`ember-${i}`" class="k-ember" :style="{ left: `${(i * 5.7) % 96}%`, animationDelay: `${(i * 0.35) % 3.5}s`, animationDuration: `${2.4 + (i % 3)}s` }" />
        <div v-if="p.profileEffect === 'creator-domain-expansion'" class="k-domain-slash" />
      </div>

      <div v-else-if="p.profileEffect === 'giorno-menacing'" aria-hidden="true" class="pointer-events-none absolute inset-0 z-20 overflow-hidden select-none">
        <span
          v-for="i in 5"
          :key="`go-${i}`"
          class="k-menacing"
          :style="{
            left: `${(i * 19 + 4) % 88}%`,
            top: `${(i * 17 + 12) % 72}%`,
            animationDelay: `${i * 0.45}s`,
            color: i % 2 === 0 ? '#facc15' : '#f472b6'
          }"
        >ゴ</span>
        <span
          v-for="i in 6"
          :key="`gspark-${i}`"
          class="k-gold-spark"
          :style="{ left: `${(i * 15 + 8) % 92}%`, animationDelay: `${i * 0.5}s` }"
        />
      </div>

      <div v-else-if="p.profileEffect === 'josuke-dorara'" aria-hidden="true" class="pointer-events-none absolute inset-0 z-20 overflow-hidden select-none">
        <span
          v-for="i in 5"
          :key="`do-${i}`"
          class="k-menacing"
          :style="{
            left: `${(i * 18 + 6) % 86}%`,
            top: `${(i * 16 + 10) % 70}%`,
            animationDelay: `${i * 0.5}s`,
            color: i % 2 === 0 ? '#7dd3fc' : '#f9a8d4'
          }"
        >ド</span>
        <span
          v-for="i in 7"
          :key="`shard-${i}`"
          class="k-diamond-shard"
          :style="{
            left: `${(i * 13 + 7) % 92}%`,
            top: `${(i * 14 + 8) % 84}%`,
            animationDelay: `${i * 0.4}s`,
            borderColor: i % 2 === 0 ? '#38bdf8' : '#f472b6'
          }"
        />
      </div>

      <div v-else-if="p.profileEffect === 'sakura-petals'" aria-hidden="true" class="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        <span v-for="i in 10" :key="`petal-${i}`" class="k-petal" :style="{ left: `${(i * 9.7) % 94}%`, animationDelay: `${(i * 0.55) % 4.5}s`, animationDuration: `${4 + (i % 3)}s` }" />
      </div>

      <div v-else-if="p.profileEffect === 'starfall' || p.profileEffect === 'creator-nebula-prism'" aria-hidden="true" class="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        <span v-for="i in 16" :key="`star-${i}`" class="k-star" :style="{ left: `${(i * 6.4) % 95}%`, top: `${(i * 9.3) % 85}%`, animationDelay: `${(i * 0.3) % 3}s`, background: p.profileEffect === 'creator-nebula-prism' && i % 2 === 0 ? '#fbbf24' : '#ffffff' }" />
      </div>

      <div v-else-if="p.profileEffect === 'dev-code-rain'" aria-hidden="true" class="pointer-events-none absolute inset-0 z-20 overflow-hidden font-mono text-[10px] font-bold">
        <span
          v-for="i in 10"
          :key="`code-${i}`"
          class="k-coderain"
          :style="{ left: `${(i * 9.5) % 92}%`, animationDelay: `${(i * 0.4) % 3}s` }"
        >
          {{ i % 2 === 0 ? '01' : '</>' }}
        </span>
      </div>

      <div v-else-if="p.profileEffect === 'dev-overclock'" aria-hidden="true" class="k-overclock pointer-events-none absolute inset-0 z-20" />

      <div v-else-if="p.profileEffect === 'cyber-scanlines' || p.profileEffect === 'win98-crt'" aria-hidden="true" class="k-scanlines pointer-events-none absolute inset-0 z-20" />

      <!-- Banner -->
      <div
        class="relative w-full"
        :class="compact ? 'h-16' : 'h-28 sm:h-32'"
        :style="{ background: bannerStyle }"
      >
        <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />
        <div v-if="!compact" class="absolute top-2.5 right-3 z-10 flex items-center gap-1.5">
          <span v-if="rolePill" class="rounded-full border px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase" :class="rolePill.cls">
            {{ rolePill.label }}
          </span>
          <span v-else class="rounded-full border border-white/15 bg-black/80 px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase">
            Nitro Perks • Free
          </span>
          <NuxtLink
            v-if="showEditButton"
            to="/profile"
            class="rounded-full border border-white/20 bg-black/85 px-2.5 py-0.5 text-[10px] font-bold text-white transition-colors hover:border-primary hover:text-primary"
          >
            Edit Profile
          </NuxtLink>
        </div>
      </div>

      <!-- Avatar + Custom Status Row -->
      <div class="relative z-10 px-4 pb-4" :class="compact ? 'pt-0' : 'pt-0 sm:px-5 sm:pb-5'">
        <div class="flex items-end justify-between gap-2">
          <div :class="compact ? '-mt-7' : '-mt-11 sm:-mt-12'">
            <AvatarWithDecoration
              :src="avatarSrc"
              :alt="displayName"
              :decoration="p.avatarDecoration"
              :status="p.status"
              :size-class="compact ? 'size-14' : 'size-20 sm:size-24'"
            />
          </div>

          <div
            v-if="p.customStatusText || p.customStatusEmoji"
            class="mb-1 max-w-[190px] rounded-xl border border-white/10 bg-[#0d0d10]/95 px-2.5 py-1.5 text-[11px] leading-tight text-zinc-200 shadow-lg"
          >
            <span v-if="p.customStatusEmoji" class="mr-1">{{ p.customStatusEmoji }}</span>
            <span class="break-words">{{ p.customStatusText }}</span>
          </div>
        </div>

        <!-- Nameplate + Badges -->
        <div class="mt-2.5 flex flex-wrap items-start justify-between gap-2">
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <h3 class="truncate font-extrabold tracking-tight" :class="[compact ? 'text-base' : 'text-xl', nameplateClass]" :style="nameplateStyle">
                {{ displayName }}
              </h3>
              <span
                v-if="p.pronouns"
                class="rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] font-medium text-zinc-300"
              >
                {{ p.pronouns }}
              </span>
            </div>
            <div class="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
              <span>@{{ handle }}</span>
              <span>•</span>
              <span class="inline-flex items-center gap-1 font-medium" :style="{ color: statusMeta.color }">
                {{ statusMeta.label }}
              </span>
              <span v-if="compact && rolePill" class="rounded px-1.5 py-0.5 text-[9px] font-bold" :class="rolePill.cls">
                {{ rolePill.label }}
              </span>
            </div>
          </div>

          <!-- Badges Pill Bar -->
          <div
            v-if="activeBadges.length"
            class="flex flex-wrap items-center gap-1 rounded-lg border border-white/10 bg-black/75 px-1.5 py-1"
          >
            <span
              v-for="badge in activeBadges"
              :key="badge.id"
              :title="badge.label"
              class="inline-flex size-5 items-center justify-center rounded text-[11px]"
              :style="{ backgroundColor: `${badge.color}22`, color: badge.color }"
            >
              {{ badge.icon }}
            </span>
          </div>
        </div>

        <!-- Full Card Details -->
        <div v-if="!compact" class="mt-3.5 space-y-3 rounded-xl border border-white/10 bg-black/70 p-3.5">
          <div v-if="p.bio">
            <div class="mb-1 text-[10px] font-bold tracking-wider text-zinc-400 uppercase">About Me</div>
            <p class="whitespace-pre-line text-xs leading-relaxed text-zinc-200">{{ p.bio }}</p>
          </div>

          <div v-if="p.favoriteQuote" class="border-l-2 pl-2.5 text-xs italic text-zinc-300" :style="{ borderColor: primaryColor }">
            "{{ p.favoriteQuote }}"
          </div>

          <div v-if="p.favoriteGenres?.length">
            <div class="mb-1.5 text-[10px] font-bold tracking-wider text-zinc-400 uppercase">Favorite Genres</div>
            <div class="flex flex-wrap gap-1.5">
              <span
                v-for="genre in p.favoriteGenres"
                :key="genre"
                class="rounded-md border px-2 py-0.5 text-[11px] font-semibold"
                :style="{ borderColor: `${primaryColor}55`, backgroundColor: `${primaryColor}18`, color: '#fff' }"
              >
                {{ genre }}
              </span>
            </div>
          </div>

          <div class="grid grid-cols-3 gap-2 border-t border-white/10 pt-2.5 text-center">
            <div class="rounded-lg bg-white/[0.03] px-2 py-1.5">
              <div class="text-sm font-extrabold text-white">{{ stats.tracked }}</div>
              <div class="text-[10px] text-zinc-400 uppercase">Tracked</div>
            </div>
            <div class="rounded-lg bg-white/[0.03] px-2 py-1.5">
              <div class="text-sm font-extrabold text-white">{{ stats.inProgress }}</div>
              <div class="text-[10px] text-zinc-400 uppercase">Watching</div>
            </div>
            <div class="rounded-lg bg-white/[0.03] px-2 py-1.5">
              <div class="text-sm font-extrabold text-white">{{ stats.badgesCount }}</div>
              <div class="text-[10px] text-zinc-400 uppercase">Badges</div>
            </div>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2 text-[10px] text-zinc-400">
            <span>{{ localLoggedIn ? 'Synced to Kuroto Cloud' : (anilistConnected ? 'AniList Linked' : 'Browser Profile') }}</span>
            <a :href="CONTACT_PERKS_URL" target="_blank" rel="noopener noreferrer" class="font-semibold text-primary hover:underline">
              Contact for Dev Perks ↗
            </a>
            <span>{{ memberSinceLabel }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
@keyframes kEmberRise {
  0% { transform: translateY(100%) scale(0.8); opacity: 0; }
  20% { opacity: 0.9; }
  100% { transform: translateY(-20%) translateX(12px) scale(0.3); opacity: 0; }
}
.k-ember {
  position: absolute;
  bottom: 0;
  width: 5px;
  height: 5px;
  border-radius: 9999px;
  background: radial-gradient(circle, #fde68a, #ef4444);
  box-shadow: 0 0 8px #ef4444;
  animation: kEmberRise 3.5s linear infinite;
}

@keyframes kMenacingFloat {
  0%, 100% { transform: translateY(0) rotate(-10deg) scale(0.95); opacity: 0.25; }
  50% { transform: translateY(-8px) rotate(-4deg) scale(1.1); opacity: 0.72; }
}
.k-menacing {
  position: absolute;
  font-size: 16px;
  font-weight: 900;
  text-shadow: 0 0 8px rgba(0, 0, 0, 0.85);
  animation: kMenacingFloat 2.8s ease-in-out infinite;
}

@keyframes kGoldSpark {
  0% { transform: translateY(100%) scale(0.6); opacity: 0; }
  25% { opacity: 0.9; }
  100% { transform: translateY(-30px) scale(0.2); opacity: 0; }
}
.k-gold-spark {
  position: absolute;
  bottom: 0;
  width: 5px;
  height: 5px;
  border-radius: 9999px;
  background: #fde047;
  box-shadow: 0 0 8px #eab308;
  animation: kGoldSpark 3.8s linear infinite;
}

@keyframes kDiamondTwinkle {
  0%, 100% { transform: rotate(45deg) scale(0.7); opacity: 0.2; }
  50% { transform: rotate(45deg) scale(1.25); opacity: 0.85; }
}
.k-diamond-shard {
  position: absolute;
  width: 7px;
  height: 7px;
  border-width: 1.5px;
  border-style: solid;
  transform: rotate(45deg);
  animation: kDiamondTwinkle 2.6s ease-in-out infinite;
}

@keyframes kDomainSlash {
  0%, 100% { opacity: 0.12; }
  50% { opacity: 0.35; }
}
.k-domain-slash {
  position: absolute;
  inset: 0;
  background: linear-gradient(125deg, transparent 46%, rgba(251, 191, 36, 0.25) 49%, rgba(239, 68, 68, 0.3) 51%, transparent 54%);
  animation: kDomainSlash 3s ease-in-out infinite;
}

@keyframes kCodeFall {
  0% { transform: translateY(-10%); opacity: 0; }
  25% { opacity: 0.65; }
  100% { transform: translateY(420px); opacity: 0; }
}
.k-coderain {
  position: absolute;
  top: 0;
  color: #22d3ee;
  text-shadow: 0 0 8px rgba(34, 211, 238, 0.75);
  animation: kCodeFall 3.8s linear infinite;
}

@keyframes kOverclock {
  0%, 100% { box-shadow: inset 0 0 18px rgba(34, 211, 238, 0.25); }
  50% { box-shadow: inset 0 0 34px rgba(239, 68, 68, 0.4); }
}
.k-overclock {
  animation: kOverclock 2.4s ease-in-out infinite;
}

@keyframes kPetalFall {
  0% { transform: translateY(-10%) translateX(0) rotate(0deg); opacity: 0; }
  15% { opacity: 0.85; }
  100% { transform: translateY(120%) translateX(28px) rotate(220deg); opacity: 0; }
}
.k-petal {
  position: absolute;
  top: 0;
  width: 8px;
  height: 6px;
  border-radius: 60% 40% 60% 40%;
  background: linear-gradient(135deg, #fbcfe8, #ec4899);
  box-shadow: 0 0 6px rgba(244, 114, 182, 0.5);
  animation: kPetalFall 4.5s linear infinite;
}

@keyframes kTwinkle {
  0%, 100% { opacity: 0.15; transform: scale(0.7); }
  50% { opacity: 0.95; transform: scale(1.25); }
}
.k-star {
  position: absolute;
  width: 3px;
  height: 3px;
  border-radius: 9999px;
  background: #fff;
  box-shadow: 0 0 6px rgba(255, 255, 255, 0.9);
  animation: kTwinkle 2.4s ease-in-out infinite;
}

.k-scanlines {
  background: repeating-linear-gradient(
    0deg,
    rgba(255, 255, 255, 0.03) 0px,
    rgba(255, 255, 255, 0.03) 1px,
    transparent 1px,
    transparent 4px
  );
  opacity: 0.5;
}
</style>
