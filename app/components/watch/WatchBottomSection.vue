<template>
  <div class="flex gap-6">
    <div class="flex-grow" data-comments-section="">
      <div class="apple-sheet @container flex w-full flex-col overflow-hidden rounded-[24px] pb-10 md:pb-4">
        <div v-show="showComments" class="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
          <div class="flex items-center gap-2.5">
            <span class="h-5 w-1.5 rounded-full bg-primary"></span>
            <h2 class="text-lg font-bold text-[var(--foreground)]">Comments</h2>
          </div>
        </div>

        <div class="relative">
          <div
            id="anime-community-comment-section"
            class="p-4 transition-opacity duration-200"
            :class="{ 'opacity-20 max-h-60 overflow-hidden pointer-events-none select-none': !showComments }"
            @click.capture="preventCommentTimestampJump"
          ></div>

          <div v-if="!showComments" class="absolute inset-0 flex items-center justify-center bg-[var(--background)]/75">
            <button
              @click="$emit('show-comments')"
              class="apple-btn-secondary rounded-full px-6 py-2.5 text-sm font-semibold shadow-lg"
            >
              Show Comments
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Sidebar: Related Anime + Recommendations -->
    <div class="watch-episodes-enter hidden shrink-0 flex-col lg:flex lg:w-[340px] xl:w-[400px]">
      <div class="apple-sheet flex-col overflow-hidden rounded-[24px] p-5">
        <div class="mb-3.5 flex items-center gap-2.5">
          <span class="h-5 w-1.5 rounded-full bg-primary"></span>
          <h2 class="text-lg font-bold text-[var(--foreground)]">Related Anime</h2>
        </div>
        <div class="relative min-h-[80px] w-full">
          <div class="space-y-2.5">
            <NuxtLink v-for="edge in visibleRelated" :key="`related-${edge.node.id}`" class="block" :to="`/anime/${edge.node.id}/1`">
              <div class="flex h-[5.2rem] gap-3 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--apple-surface-subtle)] p-1.5 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--apple-surface-strong)]">
                <div class="h-full w-[58px] flex-shrink-0 overflow-hidden rounded-xl">
                  <img :alt="edge.node.title.english || edge.node.title.romaji" class="h-full w-full object-cover" height="90" referrerpolicy="no-referrer" :src="edge.node.coverImage?.large" width="70" />
                </div>
                <div class="flex h-full min-w-0 flex-grow flex-col justify-center gap-0.5 pr-2">
                  <p class="line-clamp-2 text-sm font-semibold text-[var(--foreground)]">{{ edge.node.title.english || edge.node.title.romaji }}</p>
                  <p class="mt-0.5 flex items-center text-[11px] font-medium text-[var(--muted-foreground)]">
                    <span class="line-clamp-1 font-semibold text-primary uppercase">{{ edge.node.format }}</span>
                    <span class="mx-1.5 opacity-40">•</span>
                    <span class="shrink-0">{{ relationLabel(edge.relationType) }}</span>
                  </p>
                </div>
              </div>
            </NuxtLink>
          </div>
          <button
            v-if="!showAllRelated && hiddenRelatedCount > 0"
            class="apple-btn-secondary mt-3 w-full rounded-xl py-2.5 text-xs font-semibold"
            @click="$emit('show-all-related')"
          >
            Show {{ hiddenRelatedCount }} More
          </button>
        </div>
      </div>

      <div class="apple-sheet mt-5 flex-col overflow-hidden rounded-[24px] p-5">
        <div class="mb-3.5 flex items-center gap-2.5">
          <span class="h-5 w-1.5 rounded-full bg-primary"></span>
          <h2 class="text-lg font-bold text-[var(--foreground)]">Recommendations</h2>
        </div>
        <div class="relative min-h-[80px] w-full">
          <div class="no-scrollbar flex max-h-[18rem] w-full flex-col gap-2.5 overflow-y-scroll lg:max-h-[25rem]">
            <NuxtLink v-for="rec in recommendations" :key="rec.href" class="block" :to="rec.href">
              <div class="flex h-[5.2rem] gap-3 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--apple-surface-subtle)] p-1.5 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--apple-surface-strong)]">
                <div class="h-full w-[58px] flex-shrink-0 overflow-hidden rounded-xl">
                  <img :alt="rec.title" class="h-full w-full object-cover" height="90" :src="rec.image" width="70" />
                </div>
                <div class="flex h-full min-w-0 flex-grow flex-col justify-center gap-0.5 pr-2">
                  <p class="line-clamp-2 text-sm font-semibold text-[var(--foreground)]">{{ rec.title }}</p>
                  <p class="flex items-center text-xs text-[var(--muted-foreground)]">
                    {{ rec.format }}
                    <span class="mx-1">•</span>
                    <svg class="mr-0.5 h-3 w-3 text-amber-500" fill="currentColor" viewBox="0 0 24 24">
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
