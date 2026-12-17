<template>
  <div class="watch-sidebar-enter relative hidden shrink-0 lg:flex lg:w-[clamp(220px,20vw,320px)] lg:self-stretch">
    <div class="apple-sheet relative flex min-h-full w-full flex-col overflow-hidden rounded-[24px]">
      <div
        class="absolute inset-x-0 top-0 z-0 h-[320px] scale-110 bg-cover bg-center bg-no-repeat opacity-25 dark:opacity-35 blur-[20px]"
        :style="{ backgroundImage: `url(&quot;${anime.coverImage?.extraLarge}&quot;)` }"
      ></div>
      <div class="from-transparent via-[var(--apple-surface)] to-[var(--apple-surface)] absolute inset-0 z-0 bg-gradient-to-b"></div>

      <div class="relative z-10 flex h-full min-h-0 w-full flex-1 flex-col gap-3.5 p-4 xl:p-5">
        <div class="relative z-10 flex shrink-0 flex-col items-center gap-3.5">
          <div class="relative aspect-[2/3] w-full max-w-[165px] overflow-hidden rounded-2xl shadow-[var(--apple-shadow)] ring-1 ring-black/10 dark:ring-white/10 xl:max-w-[190px]">
            <img :alt="displayTitle" class="h-full w-full object-cover transition-transform duration-500 hover:scale-105" loading="lazy" :src="anime.coverImage?.extraLarge" />
          </div>
          <div class="w-full text-center">
            <h2 class="line-clamp-2 text-lg leading-tight font-bold text-[var(--foreground)] xl:text-xl" :title="displayTitle">{{ displayTitle }}</h2>
          </div>
        </div>

        <div class="relative z-10 flex shrink-0 flex-wrap justify-center gap-1.5 border-b border-[var(--border)] pb-3.5">
          <div class="apple-chip flex items-center gap-1 text-[11px] font-semibold text-primary">
            <svg aria-hidden="true" class="size-3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">
              <rect height="14" rx="2" ry="2" width="18" x="3" y="5"></rect><path d="M7 15h4M15 15h2M7 11h2M13 11h4"></path>
            </svg>
            <span>{{ episodeCount }}</span>
          </div>
          <div class="apple-chip text-[11px] font-semibold text-[var(--foreground)] uppercase">{{ anime.format }}</div>
          <div
            v-for="cat in categories"
            :key="`cat-${cat}`"
            class="apple-chip text-[11px] font-semibold text-[var(--foreground)] uppercase"
          >
            {{ cat }}
          </div>
        </div>

        <div class="relative z-10 no-scrollbar max-h-20 shrink-0 overflow-y-auto text-[13px] leading-relaxed text-[var(--muted-foreground)]">
          <div class="pb-2" style="white-space: pre-line">{{ anime.description }}</div>
        </div>

        <div class="relative z-10 flex shrink-0 flex-col gap-2 border-t border-[var(--border)] pt-3.5 text-[13px]">
          <div class="flex gap-2">
            <span class="w-[74px] shrink-0 font-medium text-[var(--muted-foreground)]">Start Date:</span>
            <span class="truncate text-[var(--foreground)]">
              <NuxtLink class="transition-colors hover:text-primary" :to="`/search?year=${anime.startDate?.year}`">{{ anime.startDate?.year }}</NuxtLink>
              <template v-if="startDateLabel">.{{ startDateLabel }}</template>
            </span>
          </div>
          <div class="flex gap-2">
            <span class="w-[74px] shrink-0 font-medium text-[var(--muted-foreground)]">Genres:</span>
            <span class="line-clamp-2 text-[var(--foreground)]">
              <template v-for="(genre, i) in genres" :key="genre">
                <NuxtLink class="transition-colors hover:text-primary" :to="`/search?genre=${encodeURIComponent(genre)}`">{{ genre }}</NuxtLink><template v-if="i < genres.length - 1">, </template>
              </template>
            </span>
          </div>
          <div class="flex gap-2">
            <span class="w-[74px] shrink-0 font-medium text-[var(--muted-foreground)]">Premiered:</span>
            <span class="text-[var(--foreground)] capitalize">{{ premieredLabel }}</span>
          </div>
          <div class="flex gap-2">
            <span class="w-[74px] shrink-0 font-medium text-[var(--muted-foreground)]">Duration:</span>
            <span class="text-[var(--foreground)]">{{ anime.duration }} min</span>
          </div>
          <div class="flex gap-2">
            <span class="w-[74px] shrink-0 font-medium text-[var(--muted-foreground)]">Studios:</span>
            <span class="truncate text-[var(--foreground)]">
              <template v-for="(edge, i) in studioList" :key="edge.node.id">
                <NuxtLink class="transition-colors hover:text-primary" :to="`/search?studio=${encodeURIComponent(edge.node.name)}`">{{ edge.node.name }}</NuxtLink><template v-if="i < studioList.length - 1">, </template>
              </template>
            </span>
          </div>
        </div>

        <div class="relative z-10 mt-2 shrink-0">
          <WatchRatingCard
            :user-rating="userRating"
            :hover-rating="hoverRating"
            :rating-preview-value="ratingPreviewValue"
            :display-avg="displayAvg"
            :display-votes="displayVotes"
            :format-rating-label="formatRatingLabel"
            @rate="$emit('rate', $event)"
            @clear="$emit('clear')"
            @hover="$emit('hover', $event)"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import WatchRatingCard from './WatchRatingCard.vue'

defineProps({
  anime: { type: Object, required: true },
  displayTitle: { type: String, default: '' },
  episodeCount: { type: Number, default: 0 },
  categories: { type: Array, default: () => [] },
  genres: { type: Array, default: () => [] },
  studioList: { type: Array, default: () => [] },
  premieredLabel: { type: String, default: '' },
  startDateLabel: { type: String, default: '' },
  userRating: { type: Number, default: 0 },
  hoverRating: { type: Number, default: 0 },
  ratingPreviewValue: { type: Number, default: 0 },
  displayAvg: { type: [String, Number], default: '0.0' },
  displayVotes: { type: Number, default: 0 },
  formatRatingLabel: { type: Function, required: true },
})

defineEmits(['rate', 'clear', 'hover'])
</script>
