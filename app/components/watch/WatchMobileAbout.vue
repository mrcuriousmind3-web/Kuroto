<template>
  <div class="watch-info-enter mt-6 flex flex-col lg:hidden">
    <div class="mb-3 flex items-center gap-2 px-1">
      <span class="h-5 w-1.5 rounded-full bg-primary"></span>
      <h2 class="text-lg font-bold text-[var(--foreground)]">About Anime</h2>
    </div>
    <div class="apple-sheet flex w-full flex-col gap-4 rounded-[24px] p-4">
      <div class="flex flex-row items-start gap-4">
        <div class="aspect-[2/3] w-24 shrink-0 overflow-hidden rounded-2xl shadow-sm ring-1 ring-black/10 dark:ring-white/10">
          <img :alt="displayTitle" class="h-full w-full object-cover" loading="lazy" :src="anime.coverImage?.extraLarge" />
        </div>
        <div class="flex flex-1 flex-col">
          <h3 class="line-clamp-2 text-base leading-tight font-bold text-[var(--foreground)]">{{ displayTitle }}</h3>
          <div class="mt-2.5 flex flex-wrap gap-1.5">
            <div class="apple-chip flex items-center gap-1 text-[10px] font-semibold text-primary">
              <svg aria-hidden="true" class="size-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">
                <rect height="14" rx="2" ry="2" width="18" x="3" y="5"></rect><path d="M7 15h4M15 15h2M7 11h2M13 11h4"></path>
              </svg>
              <span>{{ episodeCount }}</span>
            </div>
            <div class="apple-chip text-[10px] font-semibold uppercase">{{ anime.format }}</div>
            <div
              v-for="cat in categories"
              :key="`about-cat-${cat}`"
              class="apple-chip text-[10px] font-semibold uppercase"
            >
              {{ cat }}
            </div>
          </div>
          <div class="mt-2.5 line-clamp-4 text-xs leading-relaxed text-[var(--muted-foreground)]" style="white-space: pre-line">{{ anime.description }}</div>
        </div>
      </div>

      <div class="mt-1 flex w-full flex-col gap-3 text-sm">
        <div class="apple-inset flex flex-col gap-2 rounded-2xl p-3.5 text-xs">
          <div class="flex gap-2">
            <span class="w-[64px] shrink-0 font-medium text-[var(--muted-foreground)]">Studio:</span>
            <span class="line-clamp-1 text-[var(--foreground)]">
              <template v-for="(edge, i) in studioList" :key="`about-${edge.node.id}`">
                <NuxtLink class="transition-colors hover:text-primary" :to="`/search?studio=${encodeURIComponent(edge.node.name)}`">{{ edge.node.name }}</NuxtLink><template v-if="i < studioList.length - 1">, </template>
              </template>
            </span>
          </div>
          <div class="flex gap-2">
            <span class="w-[64px] shrink-0 font-medium text-[var(--muted-foreground)]">Aired:</span>
            <span class="truncate text-[var(--foreground)]">
              <NuxtLink class="transition-colors hover:text-primary" :to="`/search?year=${anime.startDate?.year}`">{{ anime.startDate?.year }}</NuxtLink>
            </span>
          </div>
          <div class="flex gap-2">
            <span class="w-[64px] shrink-0 font-medium text-[var(--muted-foreground)]">Genres:</span>
            <span class="line-clamp-1 text-[var(--foreground)]">
              <template v-for="(genre, i) in genres" :key="`about-genre-${genre}`">
                <NuxtLink class="transition-colors hover:text-primary" :to="`/search?genre=${encodeURIComponent(genre)}`">{{ genre }}</NuxtLink><template v-if="i < genres.length - 1">, </template>
              </template>
            </span>
          </div>
        </div>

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

      <NuxtLink
        :to="`/anime/${animeId}`"
        class="apple-btn-secondary mx-auto mt-1 flex h-10 w-full items-center justify-center rounded-full text-xs font-semibold"
      >
        <span>View Details</span>
        <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" viewBox="0 0 24 24">
          <polyline points="9 18 15 12 9 6"></polyline>
        </svg>
      </NuxtLink>
    </div>
  </div>
</template>

<script setup>
import WatchRatingCard from './WatchRatingCard.vue'

defineProps({
  animeId: { type: [String, Number], required: true },
  anime: { type: Object, required: true },
  displayTitle: { type: String, default: '' },
  episodeCount: { type: Number, default: 0 },
  categories: { type: Array, default: () => [] },
  genres: { type: Array, default: () => [] },
  studioList: { type: Array, default: () => [] },
  userRating: { type: Number, default: 0 },
  hoverRating: { type: Number, default: 0 },
  ratingPreviewValue: { type: Number, default: 0 },
  displayAvg: { type: [String, Number], default: '0.0' },
  displayVotes: { type: Number, default: 0 },
  formatRatingLabel: { type: Function, required: true },
})

defineEmits(['rate', 'clear', 'hover'])
</script>
