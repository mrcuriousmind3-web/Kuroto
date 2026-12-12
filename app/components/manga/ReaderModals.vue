<template>
  <!-- Settings Panel -->
  <Transition
    appear
    enter-active-class="transition duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
    enter-from-class="opacity-0 -translate-y-12 scale-95"
    enter-to-class="opacity-100 translate-y-0 scale-100"
    leave-active-class="transition duration-200 ease-in"
    leave-from-class="opacity-100 translate-y-0 scale-100"
    leave-to-class="opacity-0 -translate-y-4 scale-95"
    @after-enter="$emit('after-enter')"
  >
    <div v-if="showSettings" class="rpage-modal-overlay">
      <div class="rpage-settings__panel" role="dialog" aria-label="Reader settings">
        <header class="rpage-modal__head">
          <h3 class="rpage-modal__title">Settings</h3>
          <button type="button" class="rpage-modal__close" aria-label="Close settings" @click="$emit('close')">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6l12 12M18 6l-12 12"></path></svg>
          </button>
        </header>
        <div class="rpage-settings__body">
          <section class="rpage-settings__group">
            <h3 class="rpage-settings__title mono">Reading direction</h3>
            <div class="rpage-dir2" role="radiogroup" aria-label="Reading direction">
              <button type="button" role="radio" :aria-checked="settings.direction === 'ltr'" class="rpage-dir2__btn" :class="{ 'is-on': settings.direction === 'ltr' }" @click="settings.direction = 'ltr'">
                <span class="rpage-dir2__arrow" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h12"></path><path d="M13 7l5 5-5 5"></path><path d="M21 5v14"></path></svg></span>
                <span>Left to right</span>
              </button>
              <button type="button" role="radio" :aria-checked="settings.direction === 'rtl'" class="rpage-dir2__btn" :class="{ 'is-on': settings.direction === 'rtl' }" @click="settings.direction = 'rtl'">
                <span class="rpage-dir2__arrow" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5v14"></path><path d="M19 12H7"></path><path d="M11 7l-5 5 5 5"></path></svg></span>
                <span>Right to left</span>
              </button>
              <button type="button" role="radio" :aria-checked="settings.direction === 'ttb'" class="rpage-dir2__btn" :class="{ 'is-on': settings.direction === 'ttb' }" @click="settings.direction = 'ttb'">
                <span class="rpage-dir2__arrow" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21h14"></path><path d="M12 17V5"></path><path d="M7 13l5 5 5-5"></path></svg></span>
                <span>Top to bottom</span>
              </button>
            </div>
          </section>
          <section class="rpage-settings__group" :class="{ 'is-disabled': settings.direction !== 'ttb' }">
            <h3 class="rpage-settings__title mono">Auto Scroll</h3>
            <div class="rpage-settings__opts">
              <label class="rpage-opt rpage-opt--toggle" :class="{ 'is-on': settings.autoScroll }">
                <input type="checkbox" v-model="settings.autoScroll">
                <span class="rpage-opt__check" aria-hidden="true">
                  <svg v-if="settings.autoScroll" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12l5 5L20 6"></path></svg>
                </span>
                <span>Enable Auto Scroll</span>
              </label>
            </div>
            <div class="rpage-slider" v-if="settings.autoScroll">
              <div class="rpage-slider__row">
                <span class="rpage-disp__label">Speed</span>
                <input min="1" max="10" step="1" aria-label="Auto scroll speed" type="range" v-model.number="settings.autoScrollSpeed">
                <span class="rpage-slider__val mono">{{ settings.autoScrollSpeed }}x</span>
              </div>
            </div>
          </section>
          <section class="rpage-settings__group" :class="{ 'is-disabled': settings.direction === 'ttb' }">
            <h3 class="rpage-settings__title mono">Page layout</h3>
            <div class="rpage-disp" role="radiogroup" aria-label="Page layout">
              <button type="button" role="radio" :aria-checked="settings.layout === 'single'" class="rpage-disp__card" :class="{ 'is-on': settings.layout === 'single' }" @click="settings.layout = 'single'">
                <span class="rpage-disp__diagram rpage-disp__diagram--single" aria-hidden="true"><span class="rpage-disp__sheet"></span></span>
                <span class="rpage-disp__label">Single</span>
              </button>
              <button type="button" role="radio" :aria-checked="settings.layout === 'double'" class="rpage-disp__card" :class="{ 'is-on': settings.layout === 'double' }" @click="settings.layout = 'double'">
                <span class="rpage-disp__diagram rpage-disp__diagram--double" aria-hidden="true"><span class="rpage-disp__sheet"></span><span class="rpage-disp__sheet"></span></span>
                <span class="rpage-disp__label">Double</span>
              </button>
            </div>
            <div class="rpage-settings__opts" v-if="settings.layout === 'double'">
              <label class="rpage-opt rpage-opt--toggle" :class="{ 'is-on': settings.doubleOffset }">
                <input type="checkbox" v-model="settings.doubleOffset" :disabled="settings.autoDetectSpread">
                <span class="rpage-opt__check" aria-hidden="true">
                  <svg v-if="settings.doubleOffset" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12l5 5L20 6"></path></svg>
                </span>
                <span>Page offset (show page 1 alone)</span>
              </label>
              <label class="rpage-opt rpage-opt--toggle" :class="{ 'is-on': settings.autoDetectSpread }">
                <input type="checkbox" v-model="settings.autoDetectSpread">
                <span class="rpage-opt__check" aria-hidden="true">
                  <svg v-if="settings.autoDetectSpread" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12l5 5L20 6"></path></svg>
                </span>
                <span>Auto-detect spreads & offset</span>
              </label>
            </div>
          </section>
          <section class="rpage-settings__group">
            <h3 class="rpage-settings__title mono">Progress bar</h3>
            <div class="rpage-pb" role="radiogroup" aria-label="Progress bar position">
              <button
                v-for="opt in progressOptions"
                :key="opt.value"
                type="button"
                role="radio"
                :aria-checked="settings.progressPos === opt.value"
                :title="opt.label"
                :aria-label="`Progress bar ${opt.label}`"
                class="rpage-pb__btn"
                :class="{ 'is-on': settings.progressPos === opt.value }"
                @click="settings.progressPos = opt.value"
                v-html="opt.icon"
              ></button>
            </div>
          </section>
          <section class="rpage-settings__group">
            <h3 class="rpage-settings__title mono">Preload images</h3>
            <div class="rpage-settings__opts">
              <label class="rpage-opt" :class="{ 'is-on': settings.preload === 'some' }">
                <input type="radio" value="some" v-model="settings.preload" name="preload">
                <span class="rpage-opt__dot" aria-hidden="true"></span><span>Preload some</span>
              </label>
              <label class="rpage-opt" :class="{ 'is-on': settings.preload === 'all' }">
                <input type="radio" value="all" v-model="settings.preload" name="preload">
                <span class="rpage-opt__dot" aria-hidden="true"></span><span>Preload all</span>
              </label>
            </div>
          </section>
          <section class="rpage-settings__group">
            <div class="rpage-settings__opts">
              <label class="rpage-opt rpage-opt--toggle" :class="{ 'is-on': settings.greyscale }">
                <input type="checkbox" v-model="settings.greyscale">
                <span class="rpage-opt__check" aria-hidden="true">
                  <svg v-if="settings.greyscale" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12l5 5L20 6"></path></svg>
                </span>
                <span>Greyscale pages</span>
              </label>
            </div>
          </section>
          <section class="rpage-settings__group">
            <h3 class="rpage-settings__title mono">Dim pages</h3>
            <div class="rpage-slider">
              <div class="rpage-slider__row">
                <input min="0" max="100" step="1" aria-label="Dim amount" type="range" v-model.number="settings.dim">
                <span class="rpage-slider__val mono">{{ settings.dim }}%</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  </Transition>

  <!-- Chapter List Panel -->
  <Transition
    appear
    enter-active-class="transition duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
    enter-from-class="opacity-0 -translate-y-12 scale-95"
    enter-to-class="opacity-100 translate-y-0 scale-100"
    leave-active-class="transition duration-200 ease-in"
    leave-from-class="opacity-100 translate-y-0 scale-100"
    leave-to-class="opacity-0 -translate-y-4 scale-95"
    @after-enter="$emit('after-enter')"
  >
    <div v-if="showChapters" class="rpage-modal-overlay">
      <div class="rpage-settings__panel rpage-chapters__panel" role="dialog" aria-label="Chapter list">
        <header class="rpage-modal__head">
          <h3 class="rpage-modal__title">Chapters</h3>
          <button type="button" class="rpage-modal__close" aria-label="Close chapter list" @click="$emit('close')">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6l12 12M18 6l-12 12"></path></svg>
          </button>
        </header>
        <div class="rpage-chapters__header" v-if="availableScanlators.length">
          <div class="rpage-chapters__providers">
            <button 
              type="button"
              @click="$emit('update:activeScanId', allProvidersKey)"
              class="rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all"
              :class="effectiveScanId === allProvidersKey ? 'bg-primary text-white' : 'bg-white/5 text-gray-400 hover:text-white'"
            >
              All Providers
            </button>
            <button 
              v-for="group in availableScanlators" 
              :key="group.scanId"
              type="button"
              @click="$emit('update:activeScanId', group.scanId)"
              class="rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all"
              :class="effectiveScanId === group.scanId ? 'bg-primary text-white' : 'bg-white/5 text-gray-400 hover:text-white'"
            >
              {{ group.name }}
            </button>
          </div>
          <div class="rpage-chapters__searchrow">
            <div class="rpage-chapters__search">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              <input
                type="text"
                :value="chapterSearchQuery"
                @input="$emit('update:chapterSearchQuery', $event.target.value)"
                placeholder="Search chapter…"
                aria-label="Search chapters"
                class="rpage-chapters__search-input"
              />
              <button
                v-if="chapterSearchQuery"
                type="button"
                class="rpage-chapters__search-clear"
                aria-label="Clear search"
                @click="$emit('update:chapterSearchQuery', '')"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6l12 12M18 6l-12 12"></path></svg>
              </button>
            </div>
            <button 
              @click="$emit('toggle-sort')"
              class="inline-flex h-9 w-9 items-center justify-center whitespace-nowrap rounded-md border border-zinc-700 bg-zinc-800/50 text-sm font-medium text-white shadow-sm transition-colors hover:bg-zinc-700 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary disabled:pointer-events-none disabled:opacity-50 flex-shrink-0"
              :title="sortOrder === 'desc' ? 'Sort Ascending' : 'Sort Descending'"
            >
              <svg v-if="sortOrder === 'desc'" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide-icon lucide lucide-arrow-down-up h-4 w-4">
                <path d="m3 16 4 4 4-4"></path><path d="M7 20V4"></path><path d="m21 8-4-4-4 4"></path><path d="M17 4v16"></path>
              </svg>
              <svg v-else xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide-icon lucide lucide-arrow-up-down h-4 w-4">
                <path d="m21 16-4 4-4-4"></path><path d="M17 20V4"></path><path d="m3 8 4-4 4 4"></path><path d="M7 4v16"></path>
              </svg>
            </button>
          </div>
        </div>
        <div class="rpage-chapters__body" ref="chaptersBodyEl">
          <template v-if="effectiveScanId === allProvidersKey">
            <div v-for="g in filteredChapterGroups" :key="g.number" class="rpage-chapters__group">
              <div class="rpage-chapters__numlabel mono">Chapter {{ g.number }}</div>
              <div class="rpage-chapters__variants">
                <button
                  v-for="entry in g.entries"
                  :key="entry.id"
                  type="button"
                  class="rpage-chapters__variant"
                  :class="{ 'is-current': currentChapter && entry.id === currentChapter.id }"
                  @click="$emit('select-chapter', entry.id)"
                >
                  <span class="rpage-chapters__variant-name">{{ scanlatorName(entry.scanId) }}</span>
                  <span class="rpage-chapters__pages mono">{{ entry.pageCount }}p</span>
                </button>
              </div>
            </div>
            <p v-if="!filteredChapterGroups.length" class="rpage-chapters__empty">No chapters match "{{ chapterSearchQuery }}"</p>
          </template>
          <template v-else>
            <button
              v-for="g in filteredChapterGroups"
              :key="g.number"
              type="button"
              class="rpage-chapters__item"
              :class="{ 'is-current': currentGroup && g.number === currentGroup.number }"
              @click="$emit('select-chapter', g.entries[0].id)"
            >
              <span>Chapter {{ g.number }}</span>
              <span class="rpage-chapters__pages mono">{{ g.entries[0].pageCount }}p</span>
            </button>
            <p v-if="!filteredChapterGroups.length" class="rpage-chapters__empty">No chapters match "{{ chapterSearchQuery }}"</p>
          </template>
        </div>
      </div>
    </div>
  </Transition>

  <!-- Help Panel -->
  <Transition
    appear
    enter-active-class="transition duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
    enter-from-class="opacity-0 -translate-y-12 scale-95"
    enter-to-class="opacity-100 translate-y-0 scale-100"
    leave-active-class="transition duration-200 ease-in"
    leave-from-class="opacity-100 translate-y-0 scale-100"
    leave-to-class="opacity-0 -translate-y-4 scale-95"
    @after-enter="$emit('after-enter')"
  >
    <div v-if="showHelp" class="rpage-modal-overlay">
      <div class="rpage-settings__panel rpage-help__panel" role="dialog" aria-label="Help">
        <header class="rpage-modal__head">
          <h3 class="rpage-modal__title">Shortcuts</h3>
          <button type="button" class="rpage-modal__close" aria-label="Close help" @click="$emit('close')">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6l12 12M18 6l-12 12"></path></svg>
          </button>
        </header>
        <div class="rpage-help__body">
          <div class="rpage-help__row"><span class="rpage-help__keys"><kbd>←</kbd><kbd>→</kbd></span><span>Turn page</span></div>
          <div class="rpage-help__row"><span class="rpage-help__keys"><kbd>+</kbd><kbd>-</kbd></span><span>Zoom in / out</span></div>
          <div class="rpage-help__row"><span class="rpage-help__keys"><kbd>F</kbd></span><span>Fullscreen</span></div>
          <div class="rpage-help__row"><span class="rpage-help__keys"><kbd>?</kbd></span><span>This menu</span></div>
          <div class="rpage-help__row"><span class="rpage-help__keys"><kbd>Esc</kbd></span><span>Close panel</span></div>
          <div class="rpage-help__row"><span>Drag / Swipe</span><span>Interactive page move</span></div>
          <div class="rpage-help__row"><span>Drag while zoomed</span><span>Pan around page</span></div>
          <div class="rpage-help__row"><span>Tap center</span><span>Show / hide controls</span></div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { ref } from 'vue'

defineProps({
  showSettings: Boolean,
  showChapters: Boolean,
  showHelp: Boolean,
  settings: { type: Object, required: true },
  progressOptions: { type: Array, required: true },
  availableScanlators: { type: Array, default: () => [] },
  effectiveScanId: { type: [String, Number, null], default: null },
  allProvidersKey: { type: String, required: true },
  chapterSearchQuery: { type: String, default: '' },
  sortOrder: { type: String, default: 'asc' },
  filteredChapterGroups: { type: Array, default: () => [] },
  currentChapter: { type: Object, default: null },
  currentGroup: { type: Object, default: null },
  scanlatorName: { type: Function, required: true },
})

defineEmits([
  'close',
  'after-enter',
  'update:activeScanId',
  'update:chapterSearchQuery',
  'toggle-sort',
  'select-chapter',
])

const chaptersBodyEl = ref(null)
defineExpose({ chaptersBodyEl })
</script>
