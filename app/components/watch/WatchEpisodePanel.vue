<template>
  <div class="!lg:mr-4 watch-episodes-enter relative w-full shrink-0 lg:w-[clamp(300px,28vw,420px)] lg:self-stretch c-a8yjwc">
    <div class="mr-2 flex h-full flex-col lg:absolute lg:inset-x-0 lg:top-0 lg:max-h-full c-a8yjwc">
      <div class="mb-3 flex flex-col gap-3 c-a8yjwc">
        <div class="flex flex-row flex-nowrap items-center justify-between gap-2 overflow-x-auto no-scrollbar c-a8yjwc">
          <div class="flex min-w-0 flex-shrink items-center gap-2 c-a8yjwc">
            <h1 class="flex-shrink-0 text-lg font-medium xl:text-xl c-a8yjwc">Episodes</h1>
            <span class="flex-shrink-0 rounded-md border border-white/[0.07] bg-white/[0.05] px-2 py-0.5 text-xs font-semibold text-white/70 c-a8yjwc">{{ episodeCount }}</span>
            <div v-if="episodeCount > 100" class="relative flex-shrink-0 c-a8yjwc">
              <button
                ref="rangeButtonRef"
                class="flex items-center gap-2 rounded-md border border-white/[0.08] bg-white/[0.05] px-3 py-1.5 text-sm font-medium transition-colors hover:bg-white/[0.08] c-a8yjwc"
                @click="toggleRangeOpen"
              >
                <span class="c-a8yjwc">{{ activeRangeLabel }}</span>
                <svg class="h-4 w-4 transform transition-transform c-a8yjwc" :class="{ 'rotate-180': rangeOpen }" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path class="c-a8yjwc" d="M19 9l-7 7-7-7" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"></path>
                </svg>
              </button>
              <Teleport to="body">
                <div
                  v-if="rangeOpen"
                  ref="rangeMenuRef"
                  class="no-scrollbar fixed z-[9999] max-h-60 w-28 overflow-y-auto rounded-md border border-white/[0.08] bg-black shadow-lg c-a8yjwc"
                  :style="rangeMenuStyle"
                >
                  <button
                    v-for="(group, i) in rangeGroups"
                    :key="`range-${i}`"
                    class="block w-full px-3 py-2 text-left text-sm whitespace-nowrap transition-colors hover:bg-white/[0.06] c-a8yjwc"
                    :class="!rangeShowAll && i === activeRangeIndex ? 'bg-primary/10 text-primary' : 'text-zinc-300'"
                    @click="$emit('select-range', i); rangeOpen = false"
                  >
                    {{ group.start }}-{{ group.end }}
                  </button>
                  <button
                    v-if="rangeGroups.length > 1"
                    class="block w-full px-3 py-2 text-left text-sm whitespace-nowrap transition-colors hover:bg-white/[0.06] c-a8yjwc"
                    :class="rangeShowAll ? 'bg-primary/10 text-primary' : 'text-zinc-300'"
                    @click="$emit('select-all-range'); rangeOpen = false"
                  >
                    All Eps
                  </button>
                </div>
              </Teleport>
            </div>
          </div>

          <div class="flex flex-shrink-0 flex-row items-center gap-2 c-a8yjwc">
            <button aria-label="Toggle episode view" class="text-zinc-400 transition-colors hover:text-white c-a8yjwc" @click="$emit('toggle-view-mode')">
              <svg v-if="episodeViewMode === 'grid'" aria-hidden="true" class="lucide-icon lucide lucide-rows-3 h-5 w-5" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg">
                <rect height="18" rx="2" width="18" x="3" y="3"></rect><path d="M21 9H3"></path><path d="M21 15H3"></path>
              </svg>
              <svg v-else aria-hidden="true" class="lucide-icon lucide lucide-grid-2x2 h-5 w-5" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 3v18"></path><path d="M3 12h18"></path><rect height="18" rx="2" width="18" x="3" y="3"></rect>
              </svg>
            </button>
            <button
              aria-label="Toggle spoiler shield"
              class="transition-colors c-a8yjwc"
              :class="spoilerShield ? 'text-primary hover:text-white' : 'text-zinc-400 hover:text-white'"
              :title="spoilerShield ? 'Disable spoiler shield' : 'Enable spoiler shield'"
              @click="$emit('toggle-spoiler-shield')"
            >
              <svg v-if="!spoilerShield" aria-hidden="true" class="lucide-icon lucide lucide-eye h-5 w-5" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg">
                <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"></path><circle cx="12" cy="12" r="3"></circle>
              </svg>
              <svg v-else aria-hidden="true" class="lucide-icon lucide lucide-eye-off h-5 w-5" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg">
                <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"></path><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"></path><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"></path><path d="m2 2 20 20"></path>
              </svg>
            </button>
          </div>
        </div>

        <div class="relative w-full c-a8yjwc">
          <input
            :value="episodeSearch"
            @input="$emit('update:episodeSearch', $event.target.value)"
            class="w-full rounded-lg border border-zinc-700/50 bg-zinc-800/60 px-3 py-2 pr-10 text-xs font-medium text-white placeholder-zinc-400 transition-all duration-200 outline-none focus:border-primary/50 focus:bg-zinc-800/80 focus:ring-2 focus:ring-primary/20 c-a8yjwc"
            placeholder="Search episodes..."
            type="text"
          />
          <div class="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 transform c-a8yjwc">
            <svg class="h-4 w-4 text-zinc-400 c-a8yjwc" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path class="c-a8yjwc" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"></path>
            </svg>
          </div>
        </div>
      </div>

      <div v-if="hasFillerEpisodes || hasRecapEpisodes" class="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 px-0.5 text-[10px] font-medium text-zinc-500 c-a8yjwc">
        <span v-if="hasFillerEpisodes" class="flex items-center gap-1 c-a8yjwc"><span class="h-2 w-2 rounded-full bg-yellow-400 c-a8yjwc"></span>Filler episode</span>
        <span v-if="hasRecapEpisodes" class="flex items-center gap-1 c-a8yjwc"><span class="h-2 w-2 rounded-full bg-zinc-400 c-a8yjwc"></span>Recap episode</span>
      </div>

      <div class="relative flex min-h-0 min-h-[200px] w-full flex-1 flex-col c-a8yjwc">
        <div v-if="!episodesPending && filteredEpisodes.length === 0" class="col-span-full flex flex-col items-center justify-center py-8 text-center c-a8yjwc">
          <div class="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-zinc-800/30 c-a8yjwc">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-zinc-500 c-a8yjwc" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" class="c-a8yjwc"></path>
            </svg>
          </div>
          <h3 class="mb-2 text-lg font-medium text-white c-a8yjwc">No episodes found</h3>
          <p class="mb-4 text-sm text-zinc-400 c-a8yjwc">Try searching with different keywords</p>
          <button class="rounded-lg bg-primary/20 px-4 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary/30 c-a8yjwc" @click="$emit('clear-search')">
            Clear search
          </button>
        </div>

        <template v-else>
          <!-- Grid view -->
          <div
            v-if="episodeViewMode === 'grid'"
            class="no-scrollbar h-full max-h-[26rem] !w-full !max-w-full overflow-y-auto lg:max-h-full lg:flex-1 grid grid-cols-5 content-start gap-1.5 p-0.5 pt-1 sm:grid-cols-6 md:grid-cols-7 lg:grid-cols-8 xl:grid-cols-9 2xl:grid-cols-10 transition-all duration-300 c-a8yjwc"
            data-episodes-container=""
            style="width: 100%"
          >
            <a
              v-for="ep in filteredEpisodes"
              :key="ep.number"
              class="episode-grid-stagger grid-ep-hover relative flex h-10 w-full items-center justify-center text-[12px] font-bold tracking-widest c-a8yjwc"
              :class="[
                epNum(ep) === currentEpisodeNumber
                  ? 'episode-playing pointer-events-none border border-primary bg-primary text-white shadow-[0_0_15px_rgba(var(--primary-rgb),0.3)]'
                  : ep.filler
                    ? 'border border-amber-500/40 bg-amber-500/10 text-amber-300 hover:border-amber-400/70 hover:bg-amber-500/20 hover:text-amber-200'
                    : 'border border-white/[0.06] bg-black text-zinc-400 hover:border-primary/40 hover:bg-white/[0.04] hover:text-white',
                isEpisodeWatched(ep) ? 'opacity-60 hover:opacity-100' : ''
              ]"
              style="clip-path: polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)"
              :data-episode="ep.number"
              data-no-preload="true"
              :href="episodeHref(ep.number)"
              :title="isSpoiler(ep) ? `Episode ${ep.number}` : (ep.filler ? `Ep ${ep.number} - Filler` : episodeAudioLabel(ep))"
              @click.prevent="$emit('select-episode', ep.number)"
            >
              <div class="absolute top-0 left-0 h-1 w-1 border-t border-l c-a8yjwc" :class="epNum(ep) === currentEpisodeNumber ? 'border-white/60' : ep.filler ? 'border-amber-500/40' : 'border-white/20'"></div>
              <div class="absolute right-0 bottom-0 h-1 w-1 border-r border-b c-a8yjwc" :class="epNum(ep) === currentEpisodeNumber ? 'border-white/60' : ep.filler ? 'border-amber-500/40' : 'border-white/20'"></div>
              {{ ep.number }}
            </a>
          </div>

          <!-- List view -->
          <div
            v-else
            class="no-scrollbar h-full max-h-[26rem] !w-full !max-w-full overflow-y-auto lg:max-h-full lg:flex-1 flex flex-col lg:gap-0 transition-all duration-300 c-a8yjwc"
            data-episodes-container=""
            style="width: 100%"
          >
            <div v-for="ep in filteredEpisodes" :key="ep.number" class="ep-collapse episode-stagger w-full shrink-0 c-a8yjwc">
              <div class="ep-collapse-inner c-a8yjwc">
                <a
                  class="ep-card group mb-2 w-full c-a8yjwc"
                  :class="{ 'is-playing pointer-events-none': epNum(ep) === currentEpisodeNumber, 'is-watched': isEpisodeWatched(ep) }"
                  :data-episode="ep.number"
                  data-no-preload="true"
                  :href="episodeHref(ep.number)"
                  @click.prevent="$emit('select-episode', ep.number)"
                >
                  <div v-if="episodeThumbnail(ep)" class="ep-bg c-a8yjwc" :class="{ 'blur-sm': isSpoiler(ep) }" :style="{ backgroundImage: `url(&quot;${episodeThumbnail(ep)}&quot;)` }"></div>
                  <div class="ep-scrim c-a8yjwc"></div>
                  <span v-if="epNum(ep) === currentEpisodeNumber" class="ep-arc c-a8yjwc"></span>
                  <span v-if="epNum(ep) === currentEpisodeNumber" class="ep-notch c-a8yjwc"></span>
                  <div class="ep-inner c-a8yjwc">
                    <div class="ep-thumb c-a8yjwc">
                      <img v-if="episodeThumbnail(ep)" loading="lazy" :alt="ep.title" class="h-full w-full object-cover transition-opacity duration-200 opacity-100 c-a8yjwc" :class="{ 'blur-sm': isSpoiler(ep) }" :src="episodeThumbnail(ep)" />
                      <div v-else class="flex h-full w-full items-center justify-center bg-zinc-900 text-[10px] font-semibold text-zinc-600 c-a8yjwc">EP {{ ep.number }}</div>
                      <div class="ep-play c-a8yjwc">
                        <div class="ep-play-chip c-a8yjwc">
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 translate-x-[1px] c-a8yjwc" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" class="c-a8yjwc"></path></svg>
                        </div>
                      </div>
                      <div v-if="epNum(ep) === currentEpisodeNumber" class="ep-progress c-a8yjwc">
                        <div class="ep-progress-fill c-a8yjwc" style="width: 6.36%"></div>
                      </div>
                    </div>
                    <div class="ep-info c-a8yjwc">
                      <div class="ep-head c-a8yjwc"><span class="ep-num c-a8yjwc">EP {{ String(ep.number).padStart(2, '0') }}</span></div>
                      <h4 class="ep-title c-a8yjwc">{{ isSpoiler(ep) ? `Episode ${ep.number}` : ep.title }}</h4>
                      <div class="ep-foot c-a8yjwc">
                        <div class="ep-tags c-a8yjwc">
                          <span v-if="episodeHasSub(ep)" class="ep-tag sub c-a8yjwc" title="Subbed">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="lucide-icon lucide lucide-captions h-2.5 w-2.5"><rect width="18" height="14" x="3" y="5" rx="2" ry="2"></rect><path d="M7 15h4M15 15h2M7 11h2M13 11h4"></path></svg>
                            Sub
                          </span>
                          <span v-if="episodeHasDub(ep)" class="ep-tag dub c-a8yjwc" title="Dubbed">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="lucide-icon lucide lucide-mic h-2.5 w-2.5"><path d="M12 19v3"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><rect x="9" y="2" width="6" height="13" rx="3"></rect></svg>
                            Dub
                          </span>
                          <span v-if="ep.filler" class="ep-tag filler c-a8yjwc">Filler</span>
                          <span v-else-if="ep.recap" class="ep-tag c-a8yjwc">Recap</span>
                        </div>
                        <span v-if="formatAirDate(ep.airDate)" class="ep-aired c-a8yjwc">{{ formatAirDate(ep.airDate).toUpperCase() }}</span>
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
