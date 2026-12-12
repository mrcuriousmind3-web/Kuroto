<template>
  <div class="watch-info-enter mt-8 flex flex-col lg:hidden c-1u7mu3r">
    <div class="mb-3 flex items-center gap-2 px-1 c-1u7mu3r">
      <h2 class="text-lg font-medium text-white c-1u7mu3r">About Anime</h2>
    </div>
    <div class="flex w-full flex-col gap-4 rounded-lg border border-white/5 bg-zinc-900/40 p-4 c-1u7mu3r">
      <div class="flex flex-row items-start gap-4 c-1u7mu3r">
        <div class="aspect-[2/3] w-24 shrink-0 overflow-hidden rounded-md border border-white/10 c-1u7mu3r">
          <img :alt="displayTitle" class="h-full w-full object-cover c-1u7mu3r" loading="lazy" :src="anime.coverImage?.extraLarge" />
        </div>
        <div class="flex flex-1 flex-col c-1u7mu3r">
          <h3 class="line-clamp-2 text-base leading-tight font-bold text-white c-1u7mu3r">{{ displayTitle }}</h3>
          <div class="mt-3 flex flex-wrap gap-1.5 c-1u7mu3r">
            <div class="relative flex -skew-x-12 items-center justify-center border border-white/10 bg-black/80 px-2 py-0.5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/50 hover:bg-black c-1u7mu3r">
              <div class="absolute top-0 right-0 h-full w-1 bg-white/10 c-1u7mu3r"></div>
              <div class="relative z-10 flex skew-x-12 items-center gap-1.5 text-[10px] font-black tracking-wider text-primary uppercase c-1u7mu3r">
                <svg aria-hidden="true" class="lucide-icon lucide lucide-captions size-3" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg">
                  <rect height="14" rx="2" ry="2" width="18" x="3" y="5"></rect><path d="M7 15h4M15 15h2M7 11h2M13 11h4"></path>
                </svg>
                <span class="c-1u7mu3r">{{ episodeCount }}</span>
              </div>
            </div>
            <div class="relative flex -skew-x-12 items-center justify-center border border-white/10 bg-black/80 px-2 py-0.5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/50 hover:bg-black c-1u7mu3r">
              <div class="absolute top-0 right-0 h-full w-1 bg-white/10 c-1u7mu3r"></div>
              <div class="relative z-10 flex skew-x-12 items-center justify-center text-[10px] font-black tracking-wider text-primary uppercase c-1u7mu3r">{{ anime.format }}</div>
            </div>
            <div
              v-for="cat in categories"
              :key="`about-cat-${cat}`"
              class="relative flex -skew-x-12 items-center justify-center border border-white/10 bg-black/80 px-2 py-0.5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/50 hover:bg-black c-1u7mu3r"
            >
              <div class="absolute top-0 right-0 h-full w-1 bg-white/10 c-1u7mu3r"></div>
              <div class="relative z-10 flex skew-x-12 items-center justify-center text-[10px] font-black tracking-wider text-primary uppercase c-1u7mu3r">{{ cat }}</div>
            </div>
          </div>
          <div class="mt-3 line-clamp-4 text-[11.5px] leading-relaxed text-zinc-400 c-1u7mu3r" style="white-space: pre-line">{{ anime.description }}</div>
        </div>
      </div>

      <div class="mt-1 flex w-full flex-col gap-3 text-sm text-zinc-300 c-1u7mu3r">
        <div class="flex flex-col gap-2 rounded border border-white/5 bg-black/40 p-3 text-[12px] c-1u7mu3r">
          <div class="flex gap-2 c-1u7mu3r">
            <span class="w-[60px] shrink-0 font-medium text-zinc-500 c-1u7mu3r">Studio:</span>
            <span class="line-clamp-1 text-zinc-200 c-1u7mu3r">
              <template v-for="(edge, i) in studioList" :key="`about-${edge.node.id}`">
                <NuxtLink class="transition-colors hover:text-primary c-1u7mu3r" :to="`/search?studio=${encodeURIComponent(edge.node.name)}`">{{ edge.node.name }}</NuxtLink><template v-if="i < studioList.length - 1">, </template>
              </template>
            </span>
          </div>
          <div class="flex gap-2 c-1u7mu3r">
            <span class="w-[60px] shrink-0 font-medium text-zinc-500 c-1u7mu3r">Aired:</span>
            <span class="truncate text-zinc-200 c-1u7mu3r">
              <NuxtLink class="transition-colors hover:text-primary c-1u7mu3r" :to="`/search?year=${anime.startDate?.year}`">{{ anime.startDate?.year }}</NuxtLink>
            </span>
          </div>
          <div class="flex gap-2 c-1u7mu3r">
            <span class="w-[60px] shrink-0 font-medium text-zinc-500 c-1u7mu3r">Genres:</span>
            <span class="line-clamp-1 text-zinc-200 c-1u7mu3r">
              <template v-for="(genre, i) in genres" :key="`about-genre-${genre}`">
                <NuxtLink class="transition-colors hover:text-primary c-1u7mu3r" :to="`/search?genre=${encodeURIComponent(genre)}`">{{ genre }}</NuxtLink><template v-if="i < genres.length - 1">, </template>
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
        class="group relative z-10 mx-auto mt-1 flex h-10 w-[98%] items-center justify-center overflow-hidden border border-white/10 bg-white/5 transition-all duration-300 hover:border-white/20 hover:bg-white/10 hover:shadow-[0_0_15px_rgba(255,255,255,0.1)] active:scale-95 c-1u7mu3r"
        style="transform: skew(-10deg)"
      >
        <div class="flex flex-row items-center justify-center gap-2 c-1u7mu3r" style="transform: skew(10deg)">
          <span class="relative z-10 text-[11px] font-bold tracking-widest text-zinc-300 uppercase transition-colors group-hover:text-white c-1u7mu3r">View Details</span>
          <svg class="relative z-10 h-3.5 w-3.5 text-zinc-400 transition-all duration-300 group-hover:translate-x-1 group-hover:text-white c-1u7mu3r" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <polyline points="9 18 15 12 9 6"></polyline>
          </svg>
        </div>
        <div class="absolute inset-0 -translate-x-[150%] bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-700 ease-in-out group-hover:translate-x-[150%] c-1u7mu3r"></div>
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
