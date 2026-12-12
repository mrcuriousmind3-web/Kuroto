<template>
  <div class="flex gap-5 c-1u7mu3r">
    <div class="flex-grow c-1u7mu3r" data-comments-section="">
      <div class="@container flex w-full flex-col pb-20 md:pb-0 c-g2w5l3">
        <div v-show="showComments" class="flex items-center justify-between border-b border-zinc-800/50 p-4 bg-black c-g2w5l3">
          <div class="flex items-center c-g2w5l3">
            <h2 class="text-xl font-bold text-zinc-100 c-g2w5l3">COMMENTS</h2>
          </div>
        </div>

        <div class="relative">
          <div
            id="anime-community-comment-section"
            class="p-4 c-g2w5l3 transition-all duration-300"
            :class="{ 'blur-md max-h-60 overflow-hidden pointer-events-none select-none': !showComments }"
            @click.capture="preventCommentTimestampJump"
          ></div>

          <div v-if="!showComments" class="absolute inset-0 flex items-center justify-center backdrop-blur-[1px]">
            <button
              @click="$emit('show-comments')"
              class="rounded-xl border border-zinc-700 bg-zinc-900/90 px-6 py-3 text-sm font-bold text-zinc-100 shadow-xl transition-all hover:bg-zinc-800 hover:scale-105 active:scale-95"
            >
              Show Comments
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Sidebar: Related Anime + Recommendations -->
    <div class="watch-episodes-enter hidden shrink-0 flex-col lg:flex lg:w-[360px] xl:w-[440px] c-1u7mu3r">
      <div class="scrollbar-hide flex-col overflow-hidden rounded-lg c-1u7mu3r">
        <div class="mb-3 flex items-center gap-2 leading-tight c-1u7mu3r">
          <span class="ml-0.5 h-6 w-[.35rem] rounded-md bg-white md:w-[.3rem] c-1u7mu3r"></span>
          <h2 class="text-lg font-medium xl:text-xl c-1u7mu3r">Related Anime</h2>
        </div>
        <div class="relative min-h-[100px] w-full c-1u7mu3r">
          <div class="space-y-2 transition-all duration-300 c-1u7mu3r">
            <NuxtLink v-for="edge in visibleRelated" :key="`related-${edge.node.id}`" class="c-1u7mu3r block" :to="`/anime/${edge.node.id}/1`">
              <div class="bg-card-background mb-3 flex h-[5.4rem] gap-2 overflow-hidden rounded-lg pr-1 transition-all duration-300 ease-out md:gap-3 hover:scale-[0.975] hover:bg-[#27272c] c-1u7mu3r">
                <div class="h-full w-[65px] flex-shrink-0 rounded-lg c-1u7mu3r">
                  <img :alt="edge.node.title.english || edge.node.title.romaji" class="h-full w-full rounded-lg object-cover c-1u7mu3r" height="90" referrerpolicy="no-referrer" :src="edge.node.coverImage?.large" width="70" />
                </div>
                <div class="flex h-full min-w-0 flex-grow flex-col justify-center gap-0.5 c-1u7mu3r">
                  <p class="line-clamp-2 text-sm font-medium opacity-90 c-1u7mu3r">{{ edge.node.title.english || edge.node.title.romaji }}</p>
                  <p class="mt-1 flex items-center text-[10px] font-medium text-zinc-400 c-1u7mu3r">
                    <span class="line-clamp-1 tracking-widest text-primary uppercase drop-shadow-sm c-1u7mu3r">{{ edge.node.format }}</span>
                    <span class="mx-1.5 opacity-40 c-1u7mu3r">•</span>
                    <span class="shrink-0 c-1u7mu3r">{{ relationLabel(edge.relationType) }}</span>
                  </p>
                </div>
              </div>
            </NuxtLink>
          </div>
          <button
            v-if="!showAllRelated && hiddenRelatedCount > 0"
            class="mt-2 w-full rounded-lg border border-zinc-800/80 bg-zinc-900/30 py-2.5 text-xs font-semibold tracking-wide text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white c-1u7mu3r"
            @click="$emit('show-all-related')"
          >
            Show {{ hiddenRelatedCount }} More
          </button>
        </div>
      </div>

      <div class="scrollbar-hide flex-col overflow-y-hidden rounded-lg mt-5 c-1u7mu3r">
        <div class="mb-3 flex items-center gap-2 leading-tight c-1u7mu3r">
          <span class="ml-0.5 h-6 w-[.35rem] rounded-md bg-white md:w-[.3rem] c-1u7mu3r"></span>
          <h2 class="text-lg font-medium xl:text-xl c-1u7mu3r">Recommendations</h2>
        </div>
        <div class="relative min-h-[100px] w-full c-1u7mu3r">
          <div class="no-scrollbar flex max-h-[18rem] w-full flex-col overflow-y-scroll transition-all duration-300 lg:max-h-[25rem] c-1u7mu3r">
            <NuxtLink v-for="rec in recommendations" :key="rec.href" class="c-1u7mu3r block" :to="rec.href">
              <div class="bg-card-background mb-3 flex h-[5.4rem] gap-2 overflow-hidden rounded-lg pr-1 transition-all duration-300 ease-out hover:scale-[0.975] hover:bg-[#27272c] md:gap-3 c-1u7mu3r">
                <div class="h-full w-[65px] flex-shrink-0 rounded-lg c-1u7mu3r">
                  <img :alt="rec.title" class="h-full w-full rounded-lg object-cover c-1u7mu3r" height="90" :src="rec.image" width="70" />
                </div>
                <div class="flex h-full flex-grow flex-col justify-center gap-0.5 c-1u7mu3r">
                  <p class="line-clamp-2 text-sm font-medium opacity-90 c-1u7mu3r">{{ rec.title }}</p>
                  <p class="flex items-center text-xs text-[#ffffffb2] c-1u7mu3r">
                    {{ rec.format }}
                    <span class="mx-1 c-1u7mu3r">•</span>
                    <svg class="mr-0.5 h-3 w-3 text-yellow-500 c-1u7mu3r" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path>
                    </svg>
                    {{ rec.score }}
                  </p>
                </div>
              </div>
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  showComments: Boolean,
  visibleRelated: { type: Array, default: () => [] },
  showAllRelated: Boolean,
  hiddenRelatedCount: { type: Number, default: 0 },
  recommendations: { type: Array, default: () => [] },
  relationLabel: { type: Function, required: true },
})

defineEmits(['show-comments', 'show-all-related'])

function preventCommentTimestampJump(event) {
  const anchor = event.target?.closest?.('a')
  if (!anchor) return
  const href = anchor.getAttribute('href')
  if (href === '#' || href === '' || href === null) event.preventDefault()
}
</script>
