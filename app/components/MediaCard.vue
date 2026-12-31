<script setup>
import { computed } from 'vue'
import { useWatchlist } from '~/composables/useWatchlist'

const props = defineProps({
  media: {
    type: Object,
    required: true
  },
  isFlipped: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['toggleFlip'])

const { entries, setWatchlistStatus: apiSetWatchlistStatus, removeFromWatchlist, isUpdating } = useWatchlist()

const watchlistStatus = computed(() => {
  const id = props.media?.id
  if (!id) return null
  return entries.value[String(id)]?.watchlistStatus || null
})

const episodeLabel = computed(() => {
  if (props.media?.nextAiringEpisode?.episode) {
    return `EP ${props.media.nextAiringEpisode.episode}`
  }
  if (props.media?.totalEpisodes) {
    return `${props.media.totalEpisodes} EP`
  }
  return ''
})

function toggleFlip() {
  emit('toggleFlip', props.media.id)
}

function closeFlip() {
  if (props.isFlipped) {
    emit('toggleFlip', null)
  }
}

async function updateWatchlistStatus(status) {
  try {
    if (
      watchlistStatus.value === status ||
      (watchlistStatus.value === 'reading' && status === 'watching')
    ) {
      await removeFromWatchlist(props.media)
    } else {
      await apiSetWatchlistStatus(props.media, status)
    }
    closeFlip()
  } catch {}
}

function statusDotClass(status) {
  switch (status) {
    case 'RELEASING': return 'bg-emerald-400'
    case 'NOT_YET_RELEASED': return 'bg-sky-400'
    case 'CANCELLED': return 'bg-red-800'
    default: return 'bg-zinc-400'
  }
}
</script>

<template>
  <NuxtLink
    :to="media.href"
    class="group block"
  >
    <div class="relative mb-2.5 aspect-[2/3] w-full overflow-hidden rounded-[14px] border border-[var(--border)] bg-[var(--apple-fill)] shadow-[var(--apple-shadow)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1">
      <template v-if="!isFlipped">
        <img
          :alt="media.title"
          class="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
          decoding="async"
          loading="lazy"
          :src="media.cover"
        />

        <!-- Minimal Animetsu-style single score pill -->
        <span
          v-if="media.score"
          class="absolute top-2.5 right-2.5 z-20 inline-flex items-center gap-1 rounded-full border border-white/12 bg-black/75 px-2 py-0.5 text-[11px] font-bold text-white tabular-nums"
        >
          <svg aria-hidden="true" class="size-2.5 fill-amber-400 text-amber-400" viewBox="0 0 24 24">
            <path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" />
          </svg>
          {{ media.score }}
        </span>

        <!-- Subtle bottom vignette & hover quick-actions (HinataTV style) -->
        <div class="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/80 via-black/25 to-transparent opacity-65 transition-opacity duration-200 group-hover:opacity-100" />

        <div
          v-if="episodeLabel"
          class="pointer-events-none absolute bottom-2.5 left-2.5 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-black/75 px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-white uppercase tabular-nums transition-opacity duration-200 sm:group-hover:opacity-0"
        >
          <span class="size-1.5 rounded-full" :class="statusDotClass(media.status)" />
          {{ episodeLabel }}
        </div>

        <!-- Hover Quick-Action Overlay (Desktop) -->
        <div class="absolute inset-0 z-20 hidden flex-col items-center justify-end gap-2 bg-gradient-to-t from-black/90 via-black/35 to-transparent p-3 opacity-0 transition-opacity duration-200 sm:flex sm:group-hover:opacity-100">
          <div class="flex w-full items-center gap-2">
            <span class="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[11px] font-bold text-black shadow-md transition-transform duration-150 hover:scale-[1.03]">
              <svg class="size-3.5 translate-x-px fill-current" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
              Watch
            </span>
            <button
              v-if="!media.isManga"
              type="button"
              aria-label="Manage Watchlist"
              class="flex size-8 shrink-0 items-center justify-center rounded-full border border-white/25 bg-black/75 text-white transition-colors hover:border-primary hover:bg-primary"
              @click.stop.prevent="toggleFlip"
            >
              <svg v-if="!watchlistStatus" class="size-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                <path d="M5 12h14" /><path d="M12 5v14" />
              </svg>
              <svg v-else class="size-4 text-emerald-300" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="m5 13 4 4L19 7" />
              </svg>
            </button>
          </div>
          <div v-if="episodeLabel || media.ageRating" class="flex w-full items-center justify-between text-[10px] font-semibold text-white/80">
            <span class="tabular-nums">{{ episodeLabel || 'Series' }}</span>
            <span v-if="media.ageRating" class="truncate max-w-[90px]">{{ media.ageRating }}</span>
          </div>
        </div>

        <!-- Mobile quick-add pill -->
        <button
          v-if="!media.isManga"
          type="button"
          aria-label="Manage Watchlist"
          class="absolute right-2 bottom-2 z-30 flex size-7 items-center justify-center rounded-full border border-white/20 bg-black/80 text-white sm:hidden"
          @click.stop.prevent="toggleFlip"
        >
          <svg class="size-3.5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
            <path d="M5 12h14" /><path d="M12 5v14" />
          </svg>
        </button>
      </template>

      <div v-else class="apple-popover relative flex h-full flex-col rounded-[14px]">
        <div class="flex items-center justify-between px-3 pt-3 pb-2">
          <span class="text-[10px] font-bold tracking-wider text-primary uppercase">Add to list</span>
          <button aria-label="Close" class="flex size-6 items-center justify-center rounded-full bg-[var(--apple-fill)] text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]" @click.stop.prevent="closeFlip">
            <svg class="size-3" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" viewBox="0 0 24 24">
              <path d="M18 6 6 18" /><path d="m6 6 12 12" />
            </svg>
          </button>
        </div>
        <div class="flex flex-1 flex-col gap-1 px-2 pb-3" :class="{ 'opacity-50 pointer-events-none': isUpdating }">
          <button class="relative flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left transition-colors" :class="watchlistStatus === 'watching' || watchlistStatus === 'reading' ? 'bg-[var(--accent)] text-primary font-semibold' : 'text-[var(--foreground)] hover:bg-[var(--apple-fill)]'" @click.stop.prevent="updateWatchlistStatus('watching')">
            <span class="flex-1 text-[11px] font-medium">{{ media.isManga ? 'Reading' : 'Watching' }}</span>
            <svg v-if="watchlistStatus === 'watching' || watchlistStatus === 'reading'" class="size-3 text-primary" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="m5 13 4 4L19 7"/></svg>
          </button>
          <button class="relative flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left transition-colors" :class="watchlistStatus === 'planning' ? 'bg-[var(--accent)] text-primary font-semibold' : 'text-[var(--foreground)] hover:bg-[var(--apple-fill)]'" @click.stop.prevent="updateWatchlistStatus('planning')">
            <span class="flex-1 text-[11px] font-medium">Planning</span>
            <svg v-if="watchlistStatus === 'planning'" class="size-3 text-primary" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="m5 13 4 4L19 7"/></svg>
          </button>
          <button class="relative flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left transition-colors" :class="watchlistStatus === 'completed' ? 'bg-[var(--accent)] text-primary font-semibold' : 'text-[var(--foreground)] hover:bg-[var(--apple-fill)]'" @click.stop.prevent="updateWatchlistStatus('completed')">
            <span class="flex-1 text-[11px] font-medium">Completed</span>
            <svg v-if="watchlistStatus === 'completed'" class="size-3 text-primary" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="m5 13 4 4L19 7"/></svg>
          </button>
          <button class="relative flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left transition-colors" :class="watchlistStatus === 'paused' ? 'bg-[var(--accent)] text-primary font-semibold' : 'text-[var(--foreground)] hover:bg-[var(--apple-fill)]'" @click.stop.prevent="updateWatchlistStatus('paused')">
            <span class="flex-1 text-[11px] font-medium">Paused</span>
            <svg v-if="watchlistStatus === 'paused'" class="size-3 text-primary" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="m5 13 4 4L19 7"/></svg>
          </button>
          <button class="relative flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left transition-colors" :class="watchlistStatus === 'dropped' ? 'bg-[var(--accent)] text-primary font-semibold' : 'text-[var(--foreground)] hover:bg-[var(--apple-fill)]'" @click.stop.prevent="updateWatchlistStatus('dropped')">
            <span class="flex-1 text-[11px] font-medium">Dropped</span>
            <svg v-if="watchlistStatus === 'dropped'" class="size-3 text-primary" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="m5 13 4 4L19 7"/></svg>
          </button>
        </div>
      </div>
    </div>

    <div class="px-0.5">
      <h3
        :title="media.title"
        class="truncate text-[13.5px] font-semibold tracking-tight text-[var(--foreground)] transition-colors group-hover:text-primary"
      >
        {{ media.title }}
      </h3>
      <p class="mt-0.5 flex items-center gap-1.5 truncate text-[11px] font-medium text-[var(--muted-foreground)] tabular-nums">
        <span class="truncate">{{ media.format }}</span>
        <template v-if="media.duration">
          <span class="opacity-40">·</span>
          <span>{{ media.duration }}</span>
        </template>
      </p>
    </div>
  </NuxtLink>
</template>
