<script setup>
import { computed } from 'vue'
import AvatarWithDecoration from '~/components/AvatarWithDecoration.vue'
import {
  useProfile,
  PRESET_BANNERS,
  PROFILE_BADGES,
  STATUS_OPTIONS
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
const { user, localLoggedIn, anilistConnected } = useAuth()
const { entries } = useWatchlist()
const { getLocalData } = useProgressSync()

const p = computed(() => props.overrideProfile || storedProfile.value)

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
</script>

<template>
  <div
    class="relative overflow-hidden rounded-2xl p-[3px] shadow-2xl transition-all duration-300"
    :style="{
      background: `linear-gradient(155deg, ${primaryColor}, ${accentColor}, #09090b)`
    }"
  >
    <div
      class="relative overflow-hidden rounded-[13px] bg-[#09090b]/95 text-white"
      :style="{
        backgroundImage: `linear-gradient(180deg, ${primaryColor}22 0%, ${accentColor}30 45%, rgba(9,9,11,0.96) 100%)`
      }"
    >
      <!-- Profile Effect Overlays -->
      <div v-if="p.profileEffect === 'crimson-embers'" aria-hidden="true" class="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        <span v-for="i in 12" :key="`ember-${i}`" class="k-ember" :style="{ left: `${(i * 8.3) % 96}%`, animationDelay: `${(i * 0.45) % 4}s`, animationDuration: `${3.2 + (i % 3)}s` }" />
      </div>

      <div v-else-if="p.profileEffect === 'sakura-petals'" aria-hidden="true" class="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        <span v-for="i in 10" :key="`petal-${i}`" class="k-petal" :style="{ left: `${(i * 9.7) % 94}%`, animationDelay: `${(i * 0.55) % 4.5}s`, animationDuration: `${4 + (i % 3)}s` }" />
      </div>

      <div v-else-if="p.profileEffect === 'starfall'" aria-hidden="true" class="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        <span v-for="i in 14" :key="`star-${i}`" class="k-star" :style="{ left: `${(i * 7.1) % 95}%`, top: `${(i * 11) % 85}%`, animationDelay: `${(i * 0.35) % 3}s` }" />
      </div>

      <div v-else-if="p.profileEffect === 'cyber-scanlines'" aria-hidden="true" class="k-scanlines pointer-events-none absolute inset-0 z-20" />

      <!-- Banner -->
      <div
        class="relative w-full"
        :class="compact ? 'h-16' : 'h-28 sm:h-32'"
        :style="{ background: bannerStyle }"
      >
        <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />
        <div v-if="!compact" class="absolute top-2.5 right-3 z-10 flex items-center gap-1.5">
          <span class="rounded-full border border-white/15 bg-black/60 px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase backdrop-blur-md">
            Nitro Perks • Free
          </span>
          <NuxtLink
            v-if="showEditButton"
            to="/profile"
            class="rounded-full border border-white/20 bg-black/75 px-2.5 py-0.5 text-[10px] font-bold text-white transition-colors hover:border-primary hover:text-primary backdrop-blur-md"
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
            class="mb-1 max-w-[190px] rounded-xl border border-white/10 bg-[#0d0d10]/90 px-2.5 py-1.5 text-[11px] leading-tight text-zinc-200 shadow-lg backdrop-blur-md"
          >
            <span v-if="p.customStatusEmoji" class="mr-1">{{ p.customStatusEmoji }}</span>
            <span class="break-words">{{ p.customStatusText }}</span>
          </div>
        </div>

        <!-- Nameplate + Badges -->
        <div class="mt-2.5 flex flex-wrap items-start justify-between gap-2">
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <h3
                class="truncate font-extrabold tracking-tight"
                :class="[
                  compact ? 'text-base' : 'text-xl',
                  p.nameplateStyle === 'cyber-tag' ? 'font-mono uppercase tracking-wider' : '',
                  p.nameplateStyle === 'gradient-shift' ? 'bg-clip-text text-transparent' : 'text-white'
                ]"
                :style="{
                  textShadow: p.nameplateStyle === 'crimson-glow' ? `0 0 14px ${primaryColor}` : undefined,
                  backgroundImage: p.nameplateStyle === 'gradient-shift' ? `linear-gradient(90deg, #ffffff, ${primaryColor}, #f472b6)` : undefined
                }"
              >
                {{ displayName }}
              </h3>
              <span
                v-if="p.pronouns"
                class="rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] font-medium text-zinc-300"
              >
                {{ p.pronouns }}
              </span>
            </div>
            <div class="flex items-center gap-2 text-xs text-zinc-400">
              <span>@{{ handle }}</span>
              <span>•</span>
              <span class="inline-flex items-center gap-1 font-medium" :style="{ color: statusMeta.color }">
                {{ statusMeta.label }}
              </span>
            </div>
          </div>

          <!-- Badges Pill Bar -->
          <div
            v-if="activeBadges.length"
            class="flex flex-wrap items-center gap-1 rounded-lg border border-white/10 bg-black/55 px-1.5 py-1 backdrop-blur-md"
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
        <div v-if="!compact" class="mt-3.5 space-y-3 rounded-xl border border-white/10 bg-black/55 p-3.5 backdrop-blur-md">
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

          <div class="flex items-center justify-between border-t border-white/10 pt-2 text-[10px] text-zinc-400">
            <span>{{ localLoggedIn ? 'Synced to Kuroto Cloud' : (anilistConnected ? 'AniList Linked' : 'Browser Profile') }}</span>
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
  background: radial-gradient(circle, #fca5a5, #ef4444);
  box-shadow: 0 0 8px #ef4444;
  animation: kEmberRise 3.5s linear infinite;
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
