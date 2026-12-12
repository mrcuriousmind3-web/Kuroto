<template>
  <div class="watch-sidebar-enter relative hidden shrink-0 lg:flex lg:w-[clamp(220px,20vw,320px)] lg:self-stretch c-1u7mu3r">
    <div class="bg-card-background relative flex min-h-full w-full flex-col overflow-hidden rounded-xl border border-white/5 shadow-xl c-1u7mu3r">
      <div
        class="absolute inset-x-0 top-0 z-0 h-[320px] scale-110 bg-cover bg-center bg-no-repeat opacity-40 blur-[16px] c-1u7mu3r"
        :style="{ backgroundImage: `url(&quot;${anime.coverImage?.extraLarge}&quot;)` }"
      ></div>
      <div class="from-card-background/30 via-card-background/95 to-card-background absolute inset-0 z-0 bg-gradient-to-b c-1u7mu3r"></div>
      <div class="relative z-10 flex h-full min-h-0 w-full flex-1 flex-col gap-3 p-4 xl:gap-4 xl:p-5 c-1u7mu3r">
        <div class="relative z-10 flex shrink-0 flex-col items-center gap-4 c-1u7mu3r">
          <div class="relative aspect-[2/3] w-full max-w-[170px] overflow-hidden rounded-lg border border-white/10 shadow-2xl xl:max-w-[200px] c-1u7mu3r">
            <img
              :alt="displayTitle"
              class="h-full w-full object-cover transition-transform duration-500 hover:scale-105 c-1u7mu3r"
              loading="lazy"
              :src="anime.coverImage?.extraLarge"
            />
          </div>
          <div class="w-full text-center c-1u7mu3r">
            <h2 class="line-clamp-2 text-lg leading-tight font-bold text-white xl:text-xl c-1u7mu3r" :title="displayTitle">
              {{ displayTitle }}
            </h2>
          </div>
        </div>

        <div class="relative z-10 flex shrink-0 flex-wrap justify-center gap-2 border-b border-white/5 pb-4 c-1u7mu3r">
          <div class="relative flex -skew-x-12 items-center justify-center border border-white/10 bg-black/80 px-3 py-1 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/50 hover:bg-black c-1u7mu3r">
            <div class="absolute top-0 right-0 h-full w-1 bg-white/10 c-1u7mu3r"></div>
            <div class="relative z-10 flex skew-x-12 items-center gap-1.5 text-[11px] font-black tracking-wider text-primary uppercase c-1u7mu3r">
              <svg aria-hidden="true" class="lucide-icon lucide lucide-captions size-3.5" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg">
                <rect height="14" rx="2" ry="2" width="18" x="3" y="5"></rect>
                <path d="M7 15h4M15 15h2M7 11h2M13 11h4"></path>
              </svg>
              <span class="c-1u7mu3r">{{ episodeCount }}</span>
            </div>
          </div>
          <div class="relative flex -skew-x-12 items-center justify-center border border-white/10 bg-black/80 px-3 py-1 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/50 hover:bg-black c-1u7mu3r">
            <div class="absolute top-0 right-0 h-full w-1 bg-white/10 c-1u7mu3r"></div>
            <div class="relative z-10 flex skew-x-12 items-center justify-center text-[11px] font-black tracking-wider text-primary uppercase c-1u7mu3r">
              {{ anime.format }}
            </div>
          </div>
          <div
            v-for="cat in categories"
            :key="`cat-${cat}`"
            class="relative flex -skew-x-12 items-center justify-center border border-white/10 bg-black/80 px-3 py-1 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/50 hover:bg-black c-1u7mu3r"
          >
            <div class="absolute top-0 right-0 h-full w-1 bg-white/10 c-1u7mu3r"></div>
            <div class="relative z-10 flex skew-x-12 items-center justify-center text-[11px] font-black tracking-wider text-primary uppercase c-1u7mu3r">
              {{ cat }}
            </div>
          </div>
        </div>

        <div class="relative z-10 no-scrollbar max-h-16 shrink-0 overflow-y-auto text-[13px] leading-relaxed font-medium tracking-wide text-zinc-200/90 c-1u7mu3r">
          <div class="pb-2 c-1u7mu3r" style="white-space: pre-line">{{ anime.description }}</div>
        </div>

        <div class="relative z-10 flex shrink-0 flex-col gap-2.5 border-t border-white/5 pt-4 text-[13px] c-1u7mu3r">
          <div class="flex gap-2 c-1u7mu3r">
            <span class="w-[70px] shrink-0 font-medium text-zinc-500 c-1u7mu3r">Start Date:</span>
            <span class="truncate text-zinc-200 c-1u7mu3r">
              <NuxtLink class="transition-colors hover:text-primary c-1u7mu3r" :to="`/search?year=${anime.startDate?.year}`">{{ anime.startDate?.year }}</NuxtLink>
              <template v-if="startDateLabel">.{{ startDateLabel }}</template>
            </span>
          </div>
          <div class="flex gap-2 c-1u7mu3r">
            <span class="w-[70px] shrink-0 font-medium text-zinc-500 c-1u7mu3r">Genres:</span>
            <span class="line-clamp-2 text-zinc-200 c-1u7mu3r">
              <template v-for="(genre, i) in genres" :key="genre">
                <NuxtLink class="transition-colors hover:text-primary c-1u7mu3r" :to="`/search?genre=${encodeURIComponent(genre)}`">{{ genre }}</NuxtLink><template v-if="i < genres.length - 1">, </template>
              </template>
            </span>
          </div>
          <div class="flex gap-2 c-1u7mu3r">
            <span class="w-[70px] shrink-0 font-medium text-zinc-500 c-1u7mu3r">Premiered:</span>
            <span class="text-zinc-200 capitalize c-1u7mu3r">{{ premieredLabel }}</span>
          </div>
          <div class="flex gap-2 c-1u7mu3r">
            <span class="w-[70px] shrink-0 font-medium text-zinc-500 c-1u7mu3r">Duration:</span>
            <span class="text-zinc-200 c-1u7mu3r">{{ anime.duration }} min</span>
          </div>
          <div class="flex gap-2 c-1u7mu3r">
            <span class="w-[70px] shrink-0 font-medium text-zinc-500 c-1u7mu3r">Studios:</span>
            <span class="truncate text-zinc-200 c-1u7mu3r">
              <template v-for="(edge, i) in studioList" :key="edge.node.id">
                <NuxtLink class="transition-colors hover:text-primary c-1u7mu3r" :to="`/search?studio=${encodeURIComponent(edge.node.name)}`">{{ edge.node.name }}</NuxtLink><template v-if="i < studioList.length - 1">, </template>
              </template>
            </span>
          </div>
        </div>

        <div class="relative z-10 mt-3 shrink-0 c-1u7mu3r">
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
