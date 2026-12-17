<template>
  <main class="flex-1 pt-16 pb-0">
    <div class="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <div class="relative -mt-16 h-56 w-full overflow-hidden border-b border-[var(--border)] pt-16 sm:h-64">
        <div class="pointer-events-none absolute inset-0 z-0">
          <div class="hero-blur-layer absolute inset-0 bg-cover bg-center opacity-15"></div>
          <div class="absolute inset-0 bg-gradient-to-t from-[var(--background)] via-[var(--background)]/75 to-transparent"></div>
        </div>
        <div class="animate-fade-in-up absolute inset-x-0 bottom-0 z-10 mx-auto flex max-w-7xl items-end justify-center p-4 sm:p-6 md:px-8" style="animation-delay: 100ms;">
          <div class="text-center">
            <h1 class="mb-1 text-3xl font-bold tracking-tight text-[var(--foreground)] sm:text-4xl">Watchlist</h1>
            <p class="text-xs font-medium text-[var(--muted-foreground)] sm:text-sm">Manage and organize your anime journey</p>
          </div>
        </div>
      </div>

      <div class="mx-auto min-h-screen max-w-7xl px-4 pb-12 sm:px-6 md:px-8">
        <div class="apple-sheet animate-fade-in relative z-50 mt-6 rounded-[24px] p-4 sm:p-5" style="animation-delay: 200ms;">
          <div class="flex flex-col gap-4 xl:grid xl:grid-cols-8 xl:gap-x-3 xl:gap-y-4">
            <div class="grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-3 lg:grid-cols-4 xl:contents">
              <div class="relative w-full xl:col-span-2">
                <div class="mb-1.5 pl-1 text-xs font-semibold text-[var(--muted-foreground)]">Search</div>
                <form class="relative w-full" @submit.prevent>
                  <div class="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-3">
                    <svg class="h-3.5 w-3.5 text-[var(--muted-foreground)]" aria-hidden="true" fill="none" viewBox="0 0 20 20">
                      <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="m19 19-4-4m0-7A7 7 0 1 1 1 8a7 7 0 0 1 14 0Z"></path>
                    </svg>
                  </div>
                  <input v-model="searchQuery" class="apple-input block w-full rounded-xl px-4 py-2.5 ps-9 text-sm" placeholder="Type to search..." autocomplete="off" type="search" />
                </form>
              </div>

              <div class="relative w-full" ref="folderRef">
                <div class="mb-1.5 pl-1 text-xs font-semibold text-[var(--muted-foreground)]">Folder</div>
                <button type="button" @click="toggleDropdown('folder')" class="dropdown-button flex w-full items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--apple-fill)] px-3 py-2.5 text-sm font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--apple-fill-hover)]">
                  <span class="line-clamp-1">{{ selectedFolder }}</span>
                  <svg class="size-3.5 opacity-60 transition-transform duration-300" :class="{ 'rotate-180': activeDropdown === 'folder' }" viewBox="0 0 1024 1024"><path fill="currentColor" d="M104.704 338.752a64 64 0 0 1 90.496 0l316.8 316.8l316.8-316.8a64 64 0 0 1 90.496 90.496L557.248 791.296a64 64 0 0 1-90.496 0L104.704 429.248a64 64 0 0 1 0-90.496"></path></svg>
                </button>
                <Transition name="zoom-top">
                  <div v-if="activeDropdown === 'folder'" class="apple-popover dropdown-menu absolute left-0 top-full z-[9999] mt-2 w-full rounded-2xl p-2">
                    <button v-for="folder in folders" :key="folder.name" type="button" @click="selectFolder(folder.name)" :class="['flex w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-left text-xs font-medium transition-colors hover:bg-[var(--apple-fill)]', selectedFolder === folder.name ? 'bg-primary/12 text-primary font-semibold' : 'text-[var(--foreground)]']">
                      <svg v-if="folder.icon === 'play'" class="size-3.5 text-primary" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"></path></svg>
                      <svg v-else-if="folder.icon === 'clock'" class="size-3.5 text-amber-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><path d="M12 6v6l4 2"></path></svg>
                      <svg v-else-if="folder.icon === 'check'" class="size-3.5 text-primary" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"></path></svg>
                      <svg v-else-if="folder.icon === 'pause'" class="size-3.5 text-purple-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="14" y="3" width="5" height="18" rx="1"></rect><rect x="5" y="3" width="5" height="18" rx="1"></rect></svg>
                      <svg v-else-if="folder.icon === 'x'" class="size-3.5 text-red-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg>
                      {{ folder.name }}
                    </button>
                  </div>
                </Transition>
              </div>

              <div class="relative w-full" ref="genresRef">
                <div class="mb-1.5 pl-1 text-xs font-semibold text-[var(--muted-foreground)]">Genres</div>
                <button type="button" @click="toggleDropdown('genres')" :class="['dropdown-button flex w-full items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--apple-fill)] px-3 py-2.5 text-sm font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--apple-fill-hover)]', selectedGenres.length ? '!border-primary/40 !bg-primary/10 text-primary' : '']">
                  <span class="line-clamp-1">{{ selectedGenres.length ? selectedGenres.join(', ') : 'Select Genres' }}</span>
                  <div class="flex items-center gap-1.5 opacity-60">
                    <button v-if="selectedGenres.length" type="button" aria-label="Clear" @click.stop="clearGenres" class="p-0.5 hover:opacity-100">
                      <svg class="size-3.5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg>
                    </button>
                    <svg class="size-3.5 transition-transform duration-300" :class="{ 'rotate-180': activeDropdown === 'genres' }" viewBox="0 0 1024 1024"><path fill="currentColor" d="M104.704 338.752a64 64 0 0 1 90.496 0l316.8 316.8l316.8-316.8a64 64 0 0 1 90.496 90.496L557.248 791.296a64 64 0 0 1-90.496 0L104.704 429.248a64 64 0 0 1 0-90.496"></path></svg>
                  </div>
                </button>
                <Transition name="zoom-top">
                  <div v-if="activeDropdown === 'genres'" class="apple-popover dropdown-menu absolute left-0 top-full z-[9999] mt-2 w-full min-w-[160px] rounded-2xl p-2.5">
                    <div class="no-scrollbar grid max-h-64 grid-cols-1 gap-1 overflow-y-auto">
                      <label v-for="genre in allGenres" :key="genre" class="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-[var(--apple-fill)]">
                        <input type="checkbox" :value="genre" v-model="selectedGenres" class="size-3.5 rounded accent-primary" />
                        <span class="text-xs font-medium text-[var(--foreground)]">{{ genre }}</span>
                      </label>
                    </div>
                  </div>
                </Transition>
              </div>

              <div class="flex h-full w-full flex-col justify-end xl:hidden">
                <div class="grid grid-cols-3 px-1 pb-1 text-center text-[10px] font-semibold uppercase text-[var(--muted-foreground)]"><span>Apply</span><span>Reset</span><span>More</span></div>
                <div class="apple-inset flex h-[42px] w-full items-center divide-x divide-[var(--border)] overflow-hidden rounded-xl">
                  <button @click="activeDropdown = null" class="flex h-full flex-1 items-center justify-center text-[var(--foreground)] hover:bg-[var(--apple-fill)]" aria-label="Apply"><svg class="size-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z"></path></svg></button>
                  <button @click="resetFilters" class="flex h-full flex-1 items-center justify-center text-[var(--foreground)] hover:bg-[var(--apple-fill)]" aria-label="Reset"><svg class="size-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path></svg></button>
                  <button @click="isExpanded = !isExpanded" class="flex h-full flex-1 items-center justify-center text-[var(--foreground)] hover:bg-[var(--apple-fill)]" aria-label="Expand"><svg :class="['size-4 transition-transform duration-300', { 'rotate-180': isExpanded }]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"></path></svg></button>
                </div>
              </div>
            </div>

            <div class="secondary-expand xl:!contents" v-show="isExpanded">
              <div class="grid grid-cols-2 gap-x-3 gap-y-4 border-t border-[var(--border)] pt-4 xl:border-0 xl:pt-0 sm:grid-cols-3 lg:grid-cols-4 xl:contents">
                <div class="relative w-full" ref="yearRef">
                  <div class="mb-1.5 pl-1 text-xs font-semibold text-[var(--muted-foreground)]">Year</div>
                  <button type="button" @click="toggleDropdown('year')" class="dropdown-button flex w-full items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--apple-fill)] px-3 py-2.5 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--apple-fill-hover)]">
                    <span class="line-clamp-1">{{ selectedYear }}</span>
                    <svg class="size-3.5 opacity-60 transition-transform duration-300" :class="{ 'rotate-180': activeDropdown === 'year' }" viewBox="0 0 1024 1024"><path fill="currentColor" d="M104.704 338.752a64 64 0 0 1 90.496 0l316.8 316.8l316.8-316.8a64 64 0 0 1 90.496 90.496L557.248 791.296a64 64 0 0 1-90.496 0L104.704 429.248a64 64 0 0 1 0-90.496"></path></svg>
                  </button>
                  <Transition name="zoom-top">
                    <div v-if="activeDropdown === 'year'" class="apple-popover dropdown-menu absolute left-0 top-full z-[9999] mt-2 w-full min-w-[160px] rounded-2xl p-3">
                      <input type="text" v-model="yearSearchQuery" placeholder="Search year..." class="apple-input mb-2.5 w-full rounded-xl px-3 py-2 text-sm" />
                      <div class="no-scrollbar grid max-h-48 grid-cols-2 gap-1.5 overflow-y-auto">
                        <button v-for="year in filteredYears" :key="year" type="button" @click="selectYear(year)" :class="['rounded-lg px-2 py-1.5 text-left text-sm font-medium transition-colors hover:bg-[var(--apple-fill)]', selectedYear === String(year) ? 'bg-primary/12 text-primary font-semibold' : 'text-[var(--foreground)]']">{{ year }}</button>
                      </div>
                    </div>
                  </Transition>
                </div>

                <div class="relative w-full" ref="statusRef">
                  <div class="mb-1.5 pl-1 text-xs font-semibold text-[var(--muted-foreground)]">Status</div>
                  <button type="button" @click="toggleDropdown('status')" class="dropdown-button flex w-full items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--apple-fill)] px-3 py-2.5 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--apple-fill-hover)]">
                    <span class="line-clamp-1">{{ selectedStatus }}</span>
                    <svg class="size-3.5 opacity-60 transition-transform duration-300" :class="{ 'rotate-180': activeDropdown === 'status' }" viewBox="0 0 1024 1024"><path fill="currentColor" d="M104.704 338.752a64 64 0 0 1 90.496 0l316.8 316.8l316.8-316.8a64 64 0 0 1 90.496 90.496L557.248 791.296a64 64 0 0 1-90.496 0L104.704 429.248a64 64 0 0 1 0-90.496"></path></svg>
                  </button>
                  <Transition name="zoom-top">
                    <div v-if="activeDropdown === 'status'" class="apple-popover dropdown-menu absolute left-0 top-full z-[9999] mt-2 w-full rounded-2xl p-2">
                      <button v-for="status in statusOptions" :key="status" type="button" @click="selectStatus(status)" :class="['w-full rounded-xl px-2.5 py-1.5 text-left text-xs font-medium transition-colors hover:bg-[var(--apple-fill)]', selectedStatus === status ? 'bg-primary/12 text-primary font-semibold' : 'text-[var(--foreground)]']">{{ status }}</button>
                    </div>
                  </Transition>
                </div>

                <div class="relative w-full" ref="formatRef">
                  <div class="mb-1.5 pl-1 text-xs font-semibold text-[var(--muted-foreground)]">Format</div>
                  <button type="button" @click="toggleDropdown('format')" class="dropdown-button flex w-full items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--apple-fill)] px-3 py-2.5 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--apple-fill-hover)]">
                    <span class="line-clamp-1">{{ selectedFormat }}</span>
                    <svg class="size-3.5 opacity-60 transition-transform duration-300" :class="{ 'rotate-180': activeDropdown === 'format' }" viewBox="0 0 1024 1024"><path fill="currentColor" d="M104.704 338.752a64 64 0 0 1 90.496 0l316.8 316.8l316.8-316.8a64 64 0 0 1 90.496 90.496L557.248 791.296a64 64 0 0 1-90.496 0L104.704 429.248a64 64 0 0 1 0-90.496"></path></svg>
                  </button>
                  <Transition name="zoom-top">
                    <div v-if="activeDropdown === 'format'" class="apple-popover dropdown-menu absolute left-0 top-full z-[9999] mt-2 w-full rounded-2xl p-2">
                      <button v-for="format in formatOptions" :key="format" type="button" @click="selectFormat(format)" :class="['w-full rounded-xl px-2.5 py-1.5 text-left text-xs font-medium transition-colors hover:bg-[var(--apple-fill)]', selectedFormat === format ? 'bg-primary/12 text-primary font-semibold' : 'text-[var(--foreground)]']">{{ format }}</button>
                    </div>
                  </Transition>
                </div>

                <div class="relative w-full" ref="sortRef">
                  <div class="mb-1.5 pl-1 text-xs font-semibold text-[var(--muted-foreground)]">Sort By</div>
                  <button type="button" @click="toggleDropdown('sort')" class="dropdown-button flex w-full items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--apple-fill)] px-3 py-2.5 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--apple-fill-hover)]">
                    <span class="line-clamp-1">{{ selectedSort }}</span>
                    <svg class="size-3.5 opacity-60 transition-transform duration-300" :class="{ 'rotate-180': activeDropdown === 'sort' }" viewBox="0 0 1024 1024"><path fill="currentColor" d="M104.704 338.752a64 64 0 0 1 90.496 0l316.8 316.8l316.8-316.8a64 64 0 0 1 90.496 90.496L557.248 791.296a64 64 0 0 1-90.496 0L104.704 429.248a64 64 0 0 1 0-90.496"></path></svg>
                  </button>
                  <Transition name="zoom-top">
                    <div v-if="activeDropdown === 'sort'" class="apple-popover dropdown-menu absolute left-0 top-full z-[9999] mt-2 w-full rounded-2xl p-2">
                      <button v-for="sort in sortOptions" :key="sort" type="button" @click="selectSort(sort)" :class="['w-full rounded-xl px-2.5 py-1.5 text-left text-xs font-medium transition-colors hover:bg-[var(--apple-fill)]', selectedSort === sort ? 'bg-primary/12 text-primary font-semibold' : 'text-[var(--foreground)]']">{{ sort }}</button>
                    </div>
                  </Transition>
                </div>

                <div class="hidden h-full w-full flex-col justify-end xl:flex">
                  <div class="grid grid-cols-2 px-1 pb-1 text-center text-[10px] font-semibold uppercase text-[var(--muted-foreground)]"><span>Apply</span><span>Reset</span></div>
                  <div class="apple-inset flex h-[42px] w-full items-center divide-x divide-[var(--border)] overflow-hidden rounded-xl">
                    <button @click="activeDropdown = null" class="flex h-full flex-1 items-center justify-center text-[var(--foreground)] hover:bg-[var(--apple-fill)]" aria-label="Apply"><svg class="size-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z"></path></svg></button>
                    <button @click="resetFilters" class="flex h-full flex-1 items-center justify-center text-[var(--foreground)] hover:bg-[var(--apple-fill)]" aria-label="Reset"><svg class="size-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path></svg></button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="pt-6">
          <div v-if="loadingData" class="flex items-center justify-center py-24">
            <svg class="h-8 w-8 animate-spin text-primary" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </div>

          <div v-else-if="animeList.length === 0" class="flex flex-col items-center justify-center py-24 sm:py-32">
            <div class="animate-fade-in-up flex flex-col items-center text-center">
              <div class="apple-sheet mb-6 flex h-20 w-20 items-center justify-center rounded-3xl">
                <svg class="h-8 w-8 text-primary" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path d="M10 2v8l3-3 3 3V2"></path><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"></path>
                </svg>
              </div>
              <h3 class="mb-2 text-xl font-bold text-[var(--foreground)]">No Anime Found</h3>
              <p class="mb-6 max-w-[300px] text-sm text-[var(--muted-foreground)]">
                Your watchlist is empty. Add anime from any show page or sign in to sync across devices!
              </p>
              <div class="flex flex-wrap justify-center gap-3">
                <NuxtLink to="/home" class="apple-btn-primary rounded-full px-6 py-2.5 text-sm font-semibold">Explore Anime</NuxtLink>
                <button v-if="!loggedIn" @click="openLoginModal()" class="apple-btn-secondary rounded-full px-5 py-2.5 text-sm font-semibold">Sign In to Sync</button>
              </div>
            </div>
          </div>

          <div v-if="filteredAnimeList.length > 0" class="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            <div v-for="anime in filteredAnimeList" :key="anime.id" class="group relative mb-6">
              <MediaCard :media="anime" :is-flipped="flippedId === anime.id" @toggle-flip="toggleFlip" />
              <button @click.prevent="removeFromWatchlist(anime)" class="absolute right-2 bottom-2 z-20 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-white/70 opacity-0 backdrop-blur-md transition-all group-hover:opacity-100 hover:bg-red-500 hover:text-white focus:opacity-100" aria-label="Remove from watchlist">
                <svg class="size-3" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M10 11v6"></path><path d="M14 11v6"></path><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"></path><path d="M3 6h18"></path><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
              </button>
            </div>
          </div>

          <div v-else-if="filteredAnimeList.length === 0 && animeList.length > 0 && !loadingData" class="flex flex-col items-center justify-center py-24">
            <h3 class="mb-2 text-xl font-bold text-[var(--foreground)]">No matches found</h3>
            <p class="text-sm text-[var(--muted-foreground)]">Try adjusting your filters.</p>
            <button @click="resetFilters" class="apple-btn-secondary mt-4 rounded-full px-5 py-2 text-sm font-semibold">Clear Filters</button>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useAuth } from '~/composables/useAuth'
import { useWatchlist } from '~/composables/useWatchlist'

const { loggedIn, openLoginModal, init: initAuth } = useAuth()
const { removeFromWatchlist: apiRemoveFromWatchlist, hydrateRemote, entries } = useWatchlist()
const loadingData = ref(true)
const searchQuery = ref('')
const selectedFolder = ref('All Folders')
const selectedGenres = ref([])
const selectedYear = ref('Any year')
const yearSearchQuery = ref('')
const selectedStatus = ref('Any Status')
const selectedFormat = ref('Any Format')
const selectedSort = ref('Updated')
const isExpanded = ref(true)
const activeDropdown = ref(null)

const folders = [
  { name: 'All Folders', icon: null },
  { name: 'Watching', icon: 'play' },
  { name: 'Planning', icon: 'clock' },
  { name: 'Completed', icon: 'check' },
  { name: 'Paused', icon: 'pause' },
  { name: 'Dropped', icon: 'x' }
]
const allGenres = ['Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Horror', 'Mystery', 'Romance', 'Sci-Fi', 'Slice of Life', 'Sports', 'Supernatural', 'Thriller', 'Ecchi', 'Harem', 'Isekai', 'Mecha', 'Music', 'Psychological', 'School']
const years = Array.from({ length: 2026 - 1977 + 1 }, (_, i) => 2026 - i)
const statusOptions = ['Any Status', 'Finished', 'Releasing', 'Not Yet Released', 'Cancelled']
const formatOptions = ['Any Format', 'TV', 'Movie', 'Special', 'OVA', 'ONA', 'Music']
const sortOptions = ['Updated', 'Score', 'Popularity']

const animeList = computed(() => {
  const statusMap = { 'CURRENT': 'watching', 'PLANNING': 'planning', 'COMPLETED': 'completed', 'PAUSED': 'paused', 'DROPPED': 'dropped' }
  return Object.values(entries.value)
    .filter(entry => String(entry.type || '').toUpperCase() !== 'MANGA' && !entry.isManga)
    .map(entry => ({
      ...entry,
      href: `/anime/${entry.id}`,
      watchlistStatus: statusMap[entry.listStatus] || entry.watchlistStatus || entry.status || entry.listStatus,
      format: (entry.format || 'TV') + (entry.genres && entry.genres.length ? ' · ' + entry.genres.slice(0, 2).join(' · ') : ''),
      score: entry.score ? String(entry.score) : undefined,
      ageRating: entry.status || entry.watchlistStatus || 'Unknown',
      totalEpisodes: entry.episodes ?? entry.totalEpisodes,
      subEpisodes: entry.progress
    }))
})

const filteredYears = computed(() => (!yearSearchQuery.value ? years : years.filter(y => String(y).includes(yearSearchQuery.value))))

const filteredAnimeList = computed(() => {
  let list = animeList.value
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    list = list.filter(a => (a.title || '').toLowerCase().includes(q))
  }
  if (selectedFolder.value !== 'All Folders') {
    const map = { 'Watching': 'watching', 'Planning': 'planning', 'Completed': 'completed', 'Paused': 'paused', 'Dropped': 'dropped' }
    const target = map[selectedFolder.value]
    if (target) list = list.filter(a => a.watchlistStatus === target)
  }
  if (selectedGenres.value.length > 0) list = list.filter(a => selectedGenres.value.every(g => a.genres?.includes(g)))
  if (selectedYear.value !== 'Any year') list = list.filter(a => a.seasonYear === parseInt(selectedYear.value))
  if (selectedStatus.value !== 'Any Status') {
    const msMap = { 'Finished': 'FINISHED', 'Releasing': 'RELEASING', 'Not Yet Released': 'NOT_YET_RELEASED', 'Cancelled': 'CANCELLED' }
    if (msMap[selectedStatus.value]) list = list.filter(a => a.mediaStatus === msMap[selectedStatus.value])
  }
  if (selectedFormat.value !== 'Any Format') {
    const fmt = selectedFormat.value === 'Movie' ? 'MOVIE' : selectedFormat.value.toUpperCase()
    list = list.filter(a => String(a.format).toUpperCase().startsWith(fmt))
  }
  if (selectedSort.value === 'Updated') list = [...list].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
  else list = [...list].sort((a, b) => (b.meanScore || 0) - (a.meanScore || 0))
  return list
})

const toggleDropdown = (name) => { activeDropdown.value = activeDropdown.value === name ? null : name }
const clearGenres = () => { selectedGenres.value = [] }
const selectFolder = (n) => { selectedFolder.value = n; activeDropdown.value = null }
const selectYear = (y) => { selectedYear.value = String(y); activeDropdown.value = null }
const selectStatus = (s) => { selectedStatus.value = s; activeDropdown.value = null }
const selectFormat = (f) => { selectedFormat.value = f; activeDropdown.value = null }
const selectSort = (s) => { selectedSort.value = s; activeDropdown.value = null }
const resetFilters = () => { searchQuery.value = ''; selectedFolder.value = 'All Folders'; selectedGenres.value = []; selectedYear.value = 'Any year'; yearSearchQuery.value = ''; selectedStatus.value = 'Any Status'; selectedFormat.value = 'Any Format'; selectedSort.value = 'Updated' }

const folderRef = ref(null), genresRef = ref(null), yearRef = ref(null), statusRef = ref(null), formatRef = ref(null), sortRef = ref(null)
const handleClickOutside = (event) => {
  if (![folderRef, genresRef, yearRef, statusRef, formatRef, sortRef].some(r => r.value?.contains(event.target))) activeDropdown.value = null
}

onMounted(async () => {
  document.addEventListener('click', handleClickOutside)
  await initAuth()
  try { await hydrateRemote() } catch {}
  loadingData.value = false
})

const flippedId = ref(null)
function toggleFlip(id) { flippedId.value = flippedId.value === id ? null : id }
async function removeFromWatchlist(anime) { try { await apiRemoveFromWatchlist(anime) } catch {} }
onUnmounted(() => { document.removeEventListener('click', handleClickOutside) })
</script>

<style scoped>
.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
.zoom-top-enter-active, .zoom-top-leave-active { transition: opacity 0.2s cubic-bezier(0.16, 1, 0.3, 1), transform 0.2s cubic-bezier(0.16, 1, 0.3, 1); transform-origin: top center; }
.zoom-top-enter-from, .zoom-top-leave-to { opacity: 0; transform: scaleY(0.85) scaleX(0.95) translateY(-6px); }
.zoom-top-enter-to, .zoom-top-leave-from { opacity: 1; transform: scale(1) translateY(0); }
</style>
