<template>
  <div class="!lg:mr-4 watch-episodes-enter relative w-full shrink-0 lg:w-[clamp(300px,28vw,420px)] lg:self-stretch">
    <div class="apple-sheet flex h-full flex-col rounded-[24px] p-4 lg:absolute lg:inset-x-0 lg:top-0 lg:max-h-full">
      <div class="mb-3 flex flex-col gap-3">
        <div class="flex flex-row flex-nowrap items-center justify-between gap-2 overflow-x-auto no-scrollbar">
          <div class="flex min-w-0 flex-shrink items-center gap-2">
            <h1 class="flex-shrink-0 text-lg font-bold text-[var(--foreground)] xl:text-xl">Episodes</h1>
            <span class="apple-chip flex-shrink-0 text-xs">{{ episodeCount }}</span>
            <div v-if="episodeCount > 100" class="relative flex-shrink-0">
              <button
                ref="rangeButtonRef"
                class="apple-pill flex items-center gap-1.5 px-3 py-1 text-xs font-semibold"
                @click="toggleRangeOpen"
              >
                <span>{{ activeRangeLabel }}</span>
                <svg class="h-3.5 w-3.5 transform transition-transform" :class="{ 'rotate-180': rangeOpen }" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M19 9l-7 7-7-7" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"></path>
                </svg>
              </button>
              <Teleport to="body">
                <div
                  v-if="rangeOpen"
                  ref="rangeMenuRef"
                  class="apple-popover no-scrollbar fixed z-[9999] max-h-60 w-28 overflow-y-auto rounded-2xl p-1"
                  :style="rangeMenuStyle"
                >
                  <button
                    v-for="(group, i) in rangeGroups"
                    :key="`range-${i}`"
                    class="block w-full rounded-xl px-3 py-1.5 text-left text-xs font-medium whitespace-nowrap transition-colors hover:bg-[var(--apple-fill)]"
                    :class="!rangeShowAll && i === activeRangeIndex ? 'bg-primary/15 text-primary font-semibold' : 'text-[var(--foreground)]'"
                    @click="$emit('select-range', i); rangeOpen = false"
                  >
                    {{ group.start }}-{{ group.end }}
                  </button>
                  <button
                    v-if="rangeGroups.length > 1"
                    class="block w-full rounded-xl px-3 py-1.5 text-left text-xs font-medium whitespace-nowrap transition-colors hover:bg-[var(--apple-fill)]"
                    :class="rangeShowAll ? 'bg-primary/15 text-primary font-semibold' : 'text-[var(--foreground)]'"
                    @click="$emit('select-all-range'); rangeOpen = false"
                  >
                    All Eps
                  </button>
                </div>
              </Teleport>
            </div>
          </div>

          <div class="flex flex-shrink-0 flex-row items-center gap-1.5">
            <button
              aria-label="Toggle episode view"
              class="apple-pill flex size-8 items-center justify-center !p-0 text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              @click="$emit('toggle-view-mode')"
            >
              <svg v-if="episodeViewMode === 'grid'" aria-hidden="true" class="size-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">
                <rect height="18" rx="2" width="18" x="3" y="3"></rect><path d="M21 9H3"></path><path d="M21 15H3"></path>
              </svg>
              <svg v-else aria-hidden="true" class="size-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">
                <path d="M12 3v18"></path><path d="M3 12h18"></path><rect height="18" rx="2" width="18" x="3" y="3"></rect>
              </svg>
            </button>
            <button
              aria-label="Toggle spoiler shield"
              class="apple-pill flex size-8 items-center justify-center !p-0 transition-colors"
              :class="spoilerShield ? '!border-primary/40 !bg-primary/15 text-primary' : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'"
              :title="spoilerShield ? 'Disable spoiler shield' : 'Enable spoiler shield'"
              @click="$emit('toggle-spoiler-shield')"
            >
              <svg v-if="!spoilerShield" aria-hidden="true" class="size-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">
                <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"></path><circle cx="12" cy="12" r="3"></circle>
              </svg>
              <svg v-else aria-hidden="true" class="size-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">
                <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"></path><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"></path><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"></path><path d="m2 2 20 20"></path>
              </svg>
            </button>
          </div>
        </div>

        <div class="relative w-full">
          <input
            :value="episodeSearch"
            @input="$emit('update:episodeSearch', $event.target.value)"
            class="apple-input w-full rounded-xl px-3.5 py-2 pr-9 text-xs font-medium"
            placeholder="Search episodes..."
            type="text"
          />
          <div class="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2">
            <svg class="h-4 w-4 text-[var(--muted-foreground)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"></path>
            </svg>
          </div>
        </div>
      </div>

      <div v-if="hasFillerEpisodes || hasRecapEpisodes" class="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 px-0.5 text-[11px] font-medium text-[var(--muted-foreground)]">
        <span v-if="hasFillerEpisodes" class="flex items-center gap-1"><span class="h-2 w-2 rounded-full bg-amber-400"></span>Filler</span>
        <span v-if="hasRecapEpisodes" class="flex items-center gap-1"><span class="h-2 w-2 rounded-full bg-[var(--muted-foreground)]"></span>Recap</span>
      </div>

      <div class="relative flex min-h-0 min-h-[200px] w-full flex-1 flex-col">
        <div v-if="!episodesPending && filteredEpisodes.length === 0" class="flex flex-col items-center justify-center py-8 text-center">
          <div class="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--apple-fill)]">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-[var(--muted-foreground)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
            </svg>
          </div>
          <h3 class="mb-1 text-base font-semibold text-[var(--foreground)]">No episodes found</h3>
          <p class="mb-3 text-xs text-[var(--muted-foreground)]">Try searching with different keywords</p>
          <button class="apple-btn-secondary rounded-full px-4 py-1.5 text-xs font-semibold text-primary" @click="$emit('clear-search')">
            Clear search
          </button>
        </div>

        <template v-else>
          <!-- Grid view (Apple pill grid) -->
          <div
            v-if="episodeViewMode === 'grid'"
            class="no-scrollbar h-full max-h-[26rem] !w-full !max-w-full overflow-y-auto lg:max-h-full lg:flex-1 grid grid-cols-5 content-start gap-1.5 p-0.5 pt-1 sm:grid-cols-6 md:grid-cols-7 lg:grid-cols-6 xl:grid-cols-7 transition-all duration-300"
            data-episodes-container=""
            style="width: 100%"
          >
            <a
              v-for="ep in filteredEpisodes"
              :key="ep.number"
              class="relative flex h-9 w-full items-center justify-center rounded-xl border text-xs font-semibold transition-all duration-200"
              :class="[
                epNum(ep) === currentEpisodeNumber
                  ? 'pointer-events-none border-primary bg-primary text-white shadow-sm shadow-primary/30'
                  : ep.filler
                    ? 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20'
                    : 'border-[var(--border)] bg-[var(--apple-fill)] text-[var(--foreground)] hover:border-primary/40 hover:bg-[var(--apple-fill-hover)]',
                isEpisodeWatched(ep) ? 'opacity-55 hover:opacity-100' : ''
              ]"
              :data-episode="ep.number"
              data-no-preload="true"
              :href="episodeHref(ep.number)"
              :title="isSpoiler(ep) ? `Episode ${ep.number}` : (ep.filler ? `Ep ${ep.number} - Filler` : episodeAudioLabel(ep))"
              @click.prevent="$emit('select-episode', ep.number)"
            >
              {{ ep.number }}
            </a>
          </div>

          <!-- List view -->
          <div
            v-else
            class="no-scrollbar h-full max-h-[26rem] !w-full !max-w-full overflow-y-auto lg:max-h-full lg:flex-1 flex flex-col gap-2 transition-all duration-300"
            data-episodes-container=""
            style="width: 100%"
          >
            <div v-for="ep in filteredEpisodes" :key="ep.number" class="ep-collapse w-full shrink-0">
              <div class="ep-collapse-inner">
                <a
                  class="ep-card group w-full"
                  :class="{ 'is-playing pointer-events-none': epNum(ep) === currentEpisodeNumber, 'is-watched': isEpisodeWatched(ep) }"
                  :data-episode="ep.number"
                  data-no-preload="true"
                  :href="episodeHref(ep.number)"
                  @click.prevent="$emit('select-episode', ep.number)"
                >
                  <div v-if="episodeThumbnail(ep)" class="ep-bg" :class="{ 'blur-sm': isSpoiler(ep) }" :style="{ backgroundImage: `url(&quot;${episodeThumbnail(ep)}&quot;)` }"></div>
                  <div class="ep-scrim"></div>
                  <span v-if="epNum(ep) === currentEpisodeNumber" class="ep-arc"></span>
                  <div class="ep-inner">
                    <div class="ep-thumb">
                      <img v-if="episodeThumbnail(ep)" loading="lazy" :alt="ep.title" class="h-full w-full object-cover transition-opacity duration-200 opacity-100" :class="{ 'blur-sm': isSpoiler(ep) }" :src="episodeThumbnail(ep)" />
                      <div v-else class="flex h-full w-full items-center justify-center bg-[var(--apple-fill)] text-[10px] font-semibold text-[var(--muted-foreground)]">EP {{ ep.number }}</div>
                      <div class="ep-play">
                        <div class="ep-play-chip">
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 translate-x-[1px]" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"></path></svg>
                        </div>
                      </div>
                      <div v-if="epNum(ep) === currentEpisodeNumber" class="ep-progress">
                        <div class="ep-progress-fill" style="width: 6.36%"></div>
                      </div>
                    </div>
                    <div class="ep-info">
                      <div class="ep-head"><span class="ep-num">EP {{ String(ep.number).padStart(2, '0') }}</span></div>
                      <h4 class="ep-title">{{ isSpoiler(ep) ? `Episode ${ep.number}` : ep.title }}</h4>
                      <div class="ep-foot">
                        <div class="ep-tags">
                          <span v-if="episodeHasSub(ep)" class="ep-tag sub" title="Subbed">Sub</span>
                          <span v-if="episodeHasDub(ep)" class="ep-tag dub" title="Dubbed">Dub</span>
                          <span v-if="ep.filler" class="ep-tag filler">Filler</span>
                          <span v-else-if="ep.recap" class="ep-tag">Recap</span>
                        </div>
                        <span v-if="formatAirDate(ep.airDate)" class="ep-aired">{{ formatAirDate(ep.airDate) }}</span>
                      </div>
                    </div>
                  </div>
                </a>
              </div>
            </div>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, nextTick, onMounted, onUnmounted } from 'vue'

defineProps({
  episodeCount: { type: Number, default: 0 },
  activeRangeLabel: { type: String, default: '' },
  rangeGroups: { type: Array, default: () => [] },
  activeRangeIndex: { type: Number, default: 0 },
  rangeShowAll: Boolean,
  filteredEpisodes: { type: Array, default: () => [] },
  episodesPending: Boolean,
  episodeSearch: { type: String, default: '' },
  episodeViewMode: { type: String, default: 'grid' },
  spoilerShield: Boolean,
  currentEpisodeNumber: { type: Number, default: 1 },
  hasFillerEpisodes: Boolean,
  hasRecapEpisodes: Boolean,
  epNum: { type: Function, required: true },
  isSpoiler: { type: Function, required: true },
  episodeAudioLabel: { type: Function, required: true },
  episodeHasSub: { type: Function, required: true },
  episodeHasDub: { type: Function, required: true },
  episodeThumbnail: { type: Function, required: true },
  isEpisodeWatched: { type: Function, required: true },
  formatAirDate: { type: Function, required: true },
  episodeHref: { type: Function, required: true },
})

defineEmits([
  'select-range',
  'select-all-range',
  'toggle-view-mode',
  'toggle-spoiler-shield',
  'update:episodeSearch',
  'clear-search',
  'select-episode',
])

const rangeOpen = ref(false)
const rangeButtonRef = ref(null)
const rangeMenuRef = ref(null)
const rangeMenuStyle = ref({})

function updateRangeMenuPosition() {
  const btn = rangeButtonRef.value
  if (!btn) return
  const rect = btn.getBoundingClientRect()
  rangeMenuStyle.value = { position: 'fixed', top: `${rect.bottom + 4}px`, left: `${rect.left}px` }
}
function toggleRangeOpen() {
  rangeOpen.value = !rangeOpen.value
  if (rangeOpen.value) nextTick(updateRangeMenuPosition)
}
function handleRangeReposition() { if (rangeOpen.value) updateRangeMenuPosition() }
function handleRangeOutsideClick(e) {
  if (!rangeOpen.value) return
  if (rangeButtonRef.value?.contains(e.target) || rangeMenuRef.value?.contains(e.target)) return
  rangeOpen.value = false
}

onMounted(() => {
  window.addEventListener('resize', handleRangeReposition)
  window.addEventListener('scroll', handleRangeReposition, true)
  document.addEventListener('click', handleRangeOutsideClick, true)
})
onUnmounted(() => {
  window.removeEventListener('resize', handleRangeReposition)
  window.removeEventListener('scroll', handleRangeReposition, true)
  document.removeEventListener('click', handleRangeOutsideClick, true)
})
</script>
