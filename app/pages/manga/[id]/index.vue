<template>
  <main class="flex-1 pt-16 pb-0 text-[var(--foreground)]">
    <Transition name="slide-fade" appear>
      <div v-if="manga" class="relative -mt-16 flex min-h-screen w-full flex-col items-center gap-5 px-4 pt-16 md:px-12">

        <!-- Upper Image / Banner Background -->
        <div class="animate-fade-in absolute top-0 left-0 w-full overflow-hidden">
          <div class="absolute inset-0 z-10 h-[280px] w-full bg-gradient-to-t from-[var(--background)] via-[var(--background)]/55 to-transparent"></div>
          <img
            :alt="manga.title"
            class="h-[260px] w-screen object-cover blur-[3px] brightness-[85%] dark:brightness-[75%]"
            :src="bannerUrl"
          />
        </div>

        <!-- Content Body -->
        <div class="z-30 flex w-full flex-col gap-5 duration-700 lg:max-w-screen-xl lg:px-0 xl:max-w-screen-2xl">
          <div class="mt-[60px] flex w-full flex-col gap-6 md:mt-[120px] md:flex-row md:items-stretch">

            <!-- Left Sidebar (Vertical Poster) -->
            <div class="animate-fade-in-up flex flex-col gap-5 md:w-[250px] md:flex-shrink-0 md:self-start md:sticky md:top-24" style="animation-delay: 100ms;">
              <div class="flex flex-shrink-0 justify-center md:block">
                <img
                  class="h-[350px] w-[250px] rounded-2xl object-cover shadow-[var(--apple-shadow-popover)] ring-1 ring-black/10 dark:ring-white/10"
                  :src="posterUrl"
                  :alt="manga.title"
                />
              </div>

              <!-- Sidebar Info -->
              <div class="apple-sheet hidden rounded-[24px] p-5 md:block">
                <div class="flex h-max flex-col gap-3.5 select-none">
                  <div class="flex flex-col gap-0.5">
                    <p class="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Type</p>
                    <span class="text-sm font-medium text-[var(--foreground)]">{{ manga.type }}</span>
                  </div>
                  <div class="flex flex-col gap-0.5">
                    <p class="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Chapters</p>
                    <span class="text-sm font-medium text-[var(--foreground)]">{{ totalChapterCount }}</span>
                  </div>
                  <div class="flex flex-col gap-0.5">
                    <p class="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Average Pages</p>
                    <span class="text-sm font-medium text-[var(--foreground)]">{{ avgPages }}</span>
                  </div>
                  <div class="flex flex-col gap-0.5">
                    <p class="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Views</p>
                    <span class="text-sm font-medium text-[var(--foreground)]">{{ manga.views }}</span>
                  </div>
                  <div class="flex flex-col gap-0.5">
                    <p class="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Release Date</p>
                    <span class="text-sm font-medium text-[var(--foreground)]">{{ formatReleaseDate(manga.released) }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Right content -->
            <div class="mt-4 flex min-w-0 flex-grow flex-col gap-6 md:mt-0">
              <div class="animate-fade-in-up relative z-10 flex flex-col gap-4" style="animation-delay: 200ms;">

                <!-- Titles -->
                <div class="flex flex-col gap-1.5">
                  <h1 class="text-center text-2xl font-bold tracking-tight text-[var(--foreground)] md:text-left md:text-3xl">
                    {{ manga.title }}
                  </h1>
                  <h2 class="mx-auto w-3/4 text-center text-sm font-semibold text-primary md:w-full md:text-left md:text-base">
                    {{ manga.type }}
                  </h2>
                </div>

                <!-- Actions -->
                <div class="flex flex-wrap items-center justify-center gap-3 md:justify-start">
                  <a
                    class="apple-btn-primary rounded-full px-6 h-10 text-sm font-semibold"
                    @click.prevent="handleRead"
                    href="#"
                  >
                    <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
                      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
                    </svg>
                    Read Now
                  </a>

                  <!-- Add to List Dropdown -->
                  <div v-if="false" class="relative inline-block" ref="dropdownRef">
                    <button
                      @click="toggleDropdown"
                      class="apple-btn-secondary rounded-full px-5 h-10 text-sm font-medium"
                    >
                      <svg
                        v-if="!selectedStatus"
                        xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
                      >
                        <path d="M10 2v8l3-3 3 3V2"></path>
                        <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"></path>
                      </svg>
                      <svg
                        v-else
                        xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
                      >
                        <path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                        <path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z"></path>
                      </svg>
                      <span>{{ selectedStatus ? 'Edit List' : 'Add to List' }}</span>
                      <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="transition-transform" :class="{ 'rotate-180': dropdownOpen }">
                        <path d="m6 9 6 6 6-6"></path>
                      </svg>
                    </button>

                    <Transition
                      enter-active-class="transition duration-200 ease-out"
                      enter-from-class="opacity-0 scale-95"
                      enter-to-class="opacity-100 scale-100"
                      leave-active-class="transition duration-150 ease-in"
                      leave-from-class="opacity-100 scale-100"
                      leave-to-class="opacity-0 scale-95"
                    >
                      <div
                        v-if="dropdownOpen"
                        class="apple-popover absolute z-[9999] overflow-hidden rounded-2xl left-1/2 -translate-x-1/2 origin-top top-[calc(100%+8px)]"
                        style="min-width: 14rem; width: max-content;"
                      >
                        <div class="p-1.5">
                          <div class="flex flex-col gap-1">
                            <button
                              v-for="status in listStatuses"
                              :key="status"
                              :disabled="selectedStatus === status"
                              @click="selectStatus(status)"
                              class="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-sm text-[var(--foreground)] transition-colors hover:bg-[var(--apple-fill)] disabled:opacity-50"
                              :class="{ 'bg-primary/12 text-primary font-semibold': selectedStatus === status }"
                            >
                              <span>{{ status }}</span>
                              <svg
                                v-if="selectedStatus === status"
                                xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
                                class="ml-auto text-primary"
                              >
                                <path d="M20 6 9 17l-5-5"></path>
                              </svg>
                            </button>
                          </div>

                          <div class="my-1.5 h-px bg-[var(--border)]"></div>

                          <button
                            v-if="selectedStatus"
                            @click="removeFromList"
                            class="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-sm text-red-500 transition-colors hover:bg-red-500/10"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                              <path d="M18 6 6 18"></path>
                              <path d="m6 6 12 12"></path>
                            </svg>
                            <span>Remove from List</span>
                          </button>
                        </div>
                      </div>
                    </Transition>
                  </div>

                  <!-- Share Link -->
                  <button
                    @click="openShareDialog"
                    class="apple-btn-secondary rounded-full px-5 h-10 text-sm font-medium"
                  >
                    <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path>
                      <polyline points="16,6 12,2 8,6"></polyline>
                      <line x1="12" y1="2" x2="12" y2="15"></line>
                    </svg>
                    Share
                  </button>
                </div>

                <!-- Badges / Tags -->
                <div class="flex flex-wrap justify-center gap-2 md:justify-start">
                  <div class="apple-chip">{{ manga.type }}</div>
                  <div class="apple-chip">{{ totalChapterCount }} chapters</div>
                  <div class="apple-chip">{{ manga.views }} views</div>
                  <div class="apple-chip">{{ formatReleaseDate(manga.released) }}</div>
                </div>

              </div>

              <!-- Mobile Metadata Details -->
              <div class="apple-sheet animate-fade-in-up w-full overflow-hidden rounded-[22px] p-4 md:hidden" style="animation-delay: 300ms;">
                <div role="region" aria-label="Manga information" class="flex gap-x-6 overflow-x-auto no-scrollbar pb-1 select-none">
                  <div class="flex flex-col gap-0.5 shrink-0">
                    <p class="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Type</p>
                    <span class="text-sm font-medium text-[var(--foreground)]">{{ manga.type }}</span>
                  </div>
                  <div class="flex flex-col gap-0.5 shrink-0">
                    <p class="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Chapters</p>
                    <span class="text-sm font-medium text-[var(--foreground)]">{{ totalChapterCount }}</span>
                  </div>
                  <div class="flex flex-col gap-0.5 shrink-0">
                    <p class="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Average Pages</p>
                    <span class="text-sm font-medium text-[var(--foreground)]">{{ avgPages }}</span>
                  </div>
                  <div class="flex flex-col gap-0.5 shrink-0">
                    <p class="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Views</p>
                    <span class="text-sm font-medium text-[var(--foreground)]">{{ manga.views }}</span>
                  </div>
                  <div class="flex flex-col gap-0.5 shrink-0">
                    <p class="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Release Date</p>
                    <span class="text-sm font-medium text-[var(--foreground)]">{{ formatReleaseDate(manga.released) }}</span>
                  </div>
                </div>
              </div>

              <!-- Chapter List -->
              <div class="apple-sheet animate-fade-in-up w-full rounded-[24px] p-5 sm:p-6" style="animation-delay: 400ms;">

                <div class="mb-4 flex items-center justify-between">
                  <h2 class="text-lg font-bold text-[var(--foreground)]">Chapters</h2>
                  <span class="apple-chip text-[11px]">{{ activeGroup ? activeGroup.chapters.length : 0 }} chapters</span>
                </div>

                <!-- Chapter Controls -->
                <div class="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div class="flex flex-wrap gap-2" v-if="groupedByScanlator.length > 1">
                    <button
                      type="button"
                      @click="selectScanlator(ALL_PROVIDERS_KEY)"
                      class="genre-tag rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all"
                      :class="{ 'scanlator-active': effectiveScanId === ALL_PROVIDERS_KEY }"
                    >
                      All Providers <span class="opacity-70">({{ manga.chapters.length }})</span>
                    </button>
                    <button
                      v-for="group in groupedByScanlator"
                      :key="group.scanId"
                      type="button"
                      @click="selectScanlator(group.scanId)"
                      class="genre-tag rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all"
                      :class="{ 'scanlator-active': effectiveScanId === group.scanId }"
                    >
                      {{ group.name }} <span class="opacity-70">({{ group.chapters.length }})</span>
                    </button>
                  </div>

                  <!-- Search & Sort -->
                  <div class="flex items-center gap-2 md:ml-auto">
                    <div class="relative flex items-center w-full md:w-64">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="absolute left-3 text-[var(--muted-foreground)] pointer-events-none">
                        <circle cx="11" cy="11" r="8"></circle>
                        <path d="m21 21-4.3-4.3"></path>
                      </svg>
                      <input
                        v-model="searchQuery"
                        type="text"
                        placeholder="Search chapter..."
                        class="apple-input flex h-9 w-full rounded-xl pl-9 pr-3 text-sm"
                      />
                    </div>
                    <button
                      @click="toggleSortOrder"
                      class="apple-pill inline-flex h-9 w-9 shrink-0 items-center justify-center !p-0"
                      :title="sortOrder === 'desc' ? 'Sort Ascending' : 'Sort Descending'"
                    >
                      <svg v-if="sortOrder === 'desc'" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="m3 16 4 4 4-4"></path>
                        <path d="M7 20V4"></path>
                        <path d="m21 8-4-4-4 4"></path>
                        <path d="M17 4v16"></path>
                      </svg>
                      <svg v-else xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="m21 16-4 4-4-4"></path>
                        <path d="M17 20V4"></path>
                        <path d="m3 8 4-4 4 4"></path>
                        <path d="M7 4v16"></path>
                      </svg>
                    </button>
                  </div>
                </div>

                <!-- Chapter Rows -->
                <div class="flex flex-col gap-2">
                  <NuxtLink
                    v-for="chapter in paginatedChapters"
                    :key="chapter.id"
                    :to="`/manga/${mangaId}/${chapter.id}`"
                    class="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--apple-surface-subtle)] px-4 py-3 transition-all hover:bg-[var(--apple-fill)]"
                  >
                    <span class="flex-shrink-0 text-sm font-semibold text-[var(--foreground)]">Ch. {{ chapter.number }}</span>
                    <span class="min-w-0 flex-1 truncate text-center text-sm text-[var(--muted-foreground)]">{{ chapter.title }}</span>
                    <span v-if="effectiveScanId === ALL_PROVIDERS_KEY" class="flex-shrink-0 truncate text-xs font-semibold text-primary">{{ chapter.providerName }}</span>
                    <span class="flex-shrink-0 text-xs font-medium text-[var(--muted-foreground)]">{{ chapter.pageCount }}p</span>
                  </NuxtLink>
                  <p v-if="!paginatedChapters.length" class="py-6 text-center text-sm text-[var(--muted-foreground)]">
                    No chapters available.
                  </p>
                </div>

                <!-- Pagination -->
                <div v-if="!loading && activeGroup && activeGroup.chapters.length && totalPages > 1" class="mt-4 flex justify-center pb-2">
                  <div class="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label="Previous page"
                      :disabled="currentPage === 1"
                      class="apple-pill flex h-10 w-10 items-center justify-center !p-0 disabled:cursor-not-allowed disabled:opacity-40"
                      @click="goToPrevPage"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="h-4 w-4">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5"></path>
                      </svg>
                    </button>

                    <template v-for="item in pageItems" :key="item.type === 'page' ? `page-${item.value}` : `ellipsis-${item.key}`">
                      <button
                        v-if="item.type === 'page'"
                        type="button"
                        :class="['flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold transition-all', item.value === currentPage ? 'bg-primary text-white shadow-md shadow-primary/25' : 'apple-pill !p-0']"
                        @click="goToPage(item.value)"
                      >
                        {{ item.value }}
                      </button>
                      <button
                        v-else
                        type="button"
                        disabled
                        class="apple-pill flex h-10 w-10 cursor-default items-center justify-center !p-0 opacity-60"
                      >
                        ...
                      </button>
                    </template>

                    <button
                      type="button"
                      aria-label="Next page"
                      :disabled="currentPage === totalPages"
                      class="apple-pill flex h-10 w-10 items-center justify-center !p-0 disabled:cursor-not-allowed disabled:opacity-40"
                      @click="goToNextPage"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="h-4 w-4">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5"></path>
                      </svg>
                    </button>
                  </div>
                </div>

              </div>

            </div>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Share Dialog (Apple Sheet) -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition duration-300 ease-out"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition duration-200 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div
          v-if="shareDialogOpen"
          class="fixed inset-0 z-[10001] bg-black/55 backdrop-blur-md"
          @click="closeShareDialog"
        ></div>
      </Transition>

      <Transition
        enter-active-class="transition duration-300 ease-out"
        enter-from-class="opacity-0 scale-95"
        enter-to-class="opacity-100 scale-100"
        leave-active-class="transition duration-200 ease-in"
        leave-from-class="opacity-100 scale-100"
        leave-to-class="opacity-0 scale-95"
      >
        <div
          v-if="shareDialogOpen"
          class="apple-popover fixed top-[50%] left-[50%] -translate-x-1/2 -translate-y-1/2 z-[10002] grid w-full max-w-[calc(100%-2rem)] gap-4 rounded-[28px] overflow-hidden p-0 text-[var(--foreground)] sm:max-w-[420px]"
          role="dialog"
          aria-modal="true"
          tabindex="-1"
        >
          <div class="relative overflow-hidden px-7 pt-7 pb-4">
            <div class="relative">
              <div class="text-xl font-bold tracking-tight text-[var(--foreground)]">Share Manga</div>
              <p class="mt-1 line-clamp-1 text-sm text-[var(--muted-foreground)]">Share "{{ manga?.title || '?' }}" with friends.</p>
            </div>
          </div>

          <div class="px-7 pb-7">
            <div class="mb-6 grid grid-cols-4 gap-2.5">
              <button
                @click="shareToX"
                type="button"
                class="apple-inset group flex h-20 flex-col items-center justify-center gap-2 rounded-2xl transition-all hover:-translate-y-0.5 hover:bg-[var(--apple-fill)]"
              >
                <div class="flex flex-col items-center gap-1.5 text-[var(--muted-foreground)] transition-colors group-hover:text-[var(--foreground)]">
                  <svg viewBox="0 0 24 24" fill="currentColor" class="size-5 transition-transform group-hover:scale-110">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"></path>
                  </svg>
                  <span class="text-[10px] font-semibold tracking-wider uppercase">X</span>
                </div>
              </button>

              <button
                @click="shareToFacebook"
                type="button"
                class="apple-inset group flex h-20 flex-col items-center justify-center gap-2 rounded-2xl transition-all hover:-translate-y-0.5 hover:bg-[var(--apple-fill)]"
              >
                <div class="flex flex-col items-center gap-1.5 text-[var(--muted-foreground)] transition-colors group-hover:text-[#1877F2]">
                  <svg viewBox="0 0 24 24" fill="currentColor" class="size-5 transition-transform group-hover:scale-110">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"></path>
                  </svg>
                  <span class="text-[10px] font-semibold tracking-wider uppercase">Facebook</span>
                </div>
              </button>

              <button
                @click="shareToWhatsApp"
                type="button"
                class="apple-inset group flex h-20 flex-col items-center justify-center gap-2 rounded-2xl transition-all hover:-translate-y-0.5 hover:bg-[var(--apple-fill)]"
              >
                <div class="flex flex-col items-center gap-1.5 text-[var(--muted-foreground)] transition-colors group-hover:text-[#25D366]">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="size-5 transition-transform group-hover:scale-110">
                    <path d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719"></path>
                  </svg>
                  <span class="text-[10px] font-semibold tracking-wider uppercase">WhatsApp</span>
                </div>
              </button>

              <button
                @click="shareToTelegram"
                type="button"
                class="apple-inset group flex h-20 flex-col items-center justify-center gap-2 rounded-2xl transition-all hover:-translate-y-0.5 hover:bg-[var(--apple-fill)]"
              >
                <div class="flex flex-col items-center gap-1.5 text-[var(--muted-foreground)] transition-colors group-hover:text-[#0088CC]">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="size-5 transition-transform group-hover:scale-110">
                    <path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"></path>
                    <path d="m21.854 2.147-10.94 10.939"></path>
                  </svg>
                  <span class="text-[10px] font-semibold tracking-wider uppercase">Telegram</span>
                </div>
              </button>
            </div>

            <div class="flex flex-col gap-1.5">
              <label for="share-link" class="text-[11px] font-semibold tracking-wider text-[var(--muted-foreground)] uppercase">Copy Link</label>
              <div class="flex items-center gap-2">
                <input
                  class="apple-input flex h-11 w-full min-w-0 rounded-xl px-3.5 text-sm"
                  type="text"
                  id="share-link"
                  :value="shareUrl"
                  readonly
                />
                <button
                  @click="copyShareLink"
                  type="button"
                  title="Copy to clipboard"
                  class="apple-btn-secondary flex h-11 items-center justify-center rounded-xl px-4"
                >
                  <svg v-if="!copied" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect width="14" height="14" x="8" y="8" rx="2" ry="2"></rect>
                    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"></path>
                  </svg>
                  <svg v-else xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-primary">
                    <path d="M20 6 9 17l-5-5"></path>
                  </svg>
                </button>
              </div>
            </div>
          </div>

          <button
            @click="closeShareDialog"
            type="button"
            class="apple-pill absolute end-5 top-5 flex size-8 items-center justify-center !p-0"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M18 6 6 18"></path>
              <path d="m6 6 12 12"></path>
            </svg>
            <span class="sr-only">Close</span>
          </button>
        </div>
      </Transition>
    </Teleport>

    <!-- Error State -->
    <div v-if="!manga && error" class="flex min-h-screen items-center justify-center text-sm text-red-500">
      {{ error }}
    </div>
  </main>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useWatchlist } from '~/composables/useWatchlist'

const route = useRoute()
const mangaId = ref(route.params.id)

const manga = ref(null)
const error = ref(null)

useHead(() => {
  const title = manga.value?.title || 'Manga'
  const description = `Read ${title} free online on Kuroto.`
  return {
    title: `${title} - Read Online Free | Kuroto`, titleTemplate: '%s',
    meta: [
      { name: 'description', content: description },
      { property: 'og:title', content: `${title} - Read Online Free | Kuroto` },
      { property: 'og:description', content: description },
      { property: 'og:image', content: manga.value?.cover || manga.value?.coverImage || '/og.svg' }
    ]
  }
})
const loading = ref(true)
const dropdownOpen = ref(false)
const dropdownRef = ref(null)
const selectedStatus = ref('')

const searchQuery = ref('')
const sortOrder = ref('desc')

const shareDialogOpen = ref(false)
const copied = ref(false)
const shareUrl = computed(() => (typeof window !== 'undefined' ? window.location.href : ''))

const toggleSortOrder = () => {
  sortOrder.value = sortOrder.value === 'desc' ? 'asc' : 'desc'
  currentPage.value = 1
}

const fallbackPoster = ref(null)
const fallbackBanner = ref(null)

const apiStatusMap = {
  'Reading': 'reading',
  'Plan to Read': 'planning',
  'Completed': 'completed',
  'On Hold': 'paused',
  'Dropped': 'dropped'
}

const reverseStatusMap = {
  'reading': 'Reading',
  'planning': 'Plan to Read',
  'completed': 'Completed',
  'paused': 'On Hold',
  'dropped': 'Dropped'
}

const listStatuses = ['Reading', 'Plan to Read', 'Completed', 'On Hold', 'Dropped']

const ALL_PROVIDERS_KEY = '__all__'
const perPage = 50
const activeScanId = ref(null)
const currentPage = ref(1)

const config = useRuntimeConfig()

function imgUrl(u) {
  if (!u) return ''
  let s = String(u)

  if (s.includes('/posters/') && !s.includes('/static/posters/')) {
    s = s.replace('/posters/', '/static/posters/')
  }
  if (s.includes('/banners/') && !s.includes('/static/banners/')) {
    s = s.replace('/banners/', '/static/banners/')
  }

  if (s.startsWith(config.public.proxyApiBase)) return s

  if (s.startsWith('/')) {
    s = 'https://cdn.atsu.moe' + s
  } else if (s.startsWith('https://atsu.moe/')) {
    s = s.replace('https://atsu.moe/', 'https://cdn.atsu.moe/')
  }

  return `${config.public.proxyApiBase}/proxy?url=${encodeURIComponent(s)}&ref=https://www.atsu.moe`
}

const fetchFallbackImages = async (title, id) => {
  if (!title || !id) return
  try {
    const response = await fetch(`${config.public.mangaVaultApiBase}/atsu/search?keyword=${encodeURIComponent(title)}`)
    if (!response.ok) return
    const json = await response.json()
    const match = json?.data?.items?.find(item => item.id === id)
    if (match?.cover) fallbackPoster.value = match.cover
    if (match?.banner) fallbackBanner.value = match.banner
  } catch (err) {
    console.error('Fallback image lookup failed:', err)
  }
}

const posterUrl = computed(() => {
  return imgUrl(manga.value?.cover || fallbackPoster.value)
})

const bannerUrl = computed(() => {
  return imgUrl(manga.value?.banner || fallbackBanner.value || manga.value?.cover || fallbackPoster.value)
})

const fetchMangaData = async () => {
  if (!mangaId.value) return
  error.value = null
  loading.value = true
  try {
    const response = await fetch(`${config.public.mangaVaultApiBase}/atsu/manga/${mangaId.value}/details`)
    if (!response.ok) throw new Error('Network error fetching manga details.')
    const json = await response.json()
    manga.value = json.data
    
    if (manga.value.mediaListEntry?.status) {
      selectedStatus.value = reverseStatusMap[manga.value.mediaListEntry.status.toLowerCase()] || ''
    }

    if (!manga.value?.cover || !manga.value?.banner) {
      fetchFallbackImages(manga.value?.title, mangaId.value)
    }
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

watch(
  () => route.params.id,
  (newId) => {
    if (newId) {
      mangaId.value = newId
      activeScanId.value = null
      currentPage.value = 1
      manga.value = null
      fallbackPoster.value = null
      fallbackBanner.value = null
      fetchMangaData()
    }
  }
)

const groupedByScanlator = computed(() => {
  if (!manga.value?.chapters?.length) return []
  const order = []
  const map = {}
  for (const chapter of manga.value.chapters) {
    if (!map[chapter.scanId]) {
      map[chapter.scanId] = []
      order.push(chapter.scanId)
    }
    map[chapter.scanId].push(chapter)
  }
  return order.map((scanId, idx) => ({
    scanId,
    name: manga.value.scanlators?.[idx] || `Scanlator ${idx + 1}`,
    chapters: [...map[scanId]].sort((a, b) => b.number - a.number)
  }))
})

const allProvidersGroup = computed(() => {
  if (!groupedByScanlator.value.length) return null
  const chapters = groupedByScanlator.value
    .flatMap(group => group.chapters.map(chapter => ({ ...chapter, providerName: group.name })))
    .sort((a, b) => b.number - a.number)
  return { scanId: ALL_PROVIDERS_KEY, name: 'All Providers', chapters }
})

const effectiveScanId = computed(() => activeScanId.value || groupedByScanlator.value[0]?.scanId || null)

const activeGroup = computed(() => {
  let group
  if (effectiveScanId.value === ALL_PROVIDERS_KEY) group = allProvidersGroup.value
  else group = groupedByScanlator.value.find(g => g.scanId === effectiveScanId.value) || null

  if (!group) return null

  let chapters = [...group.chapters]

  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    chapters = chapters.filter(c => 
      c.title?.toLowerCase().includes(q) || 
      String(c.number).includes(q) ||
      c.providerName?.toLowerCase().includes(q)
    )
  }

  if (sortOrder.value === 'asc') {
    chapters = chapters.sort((a, b) => a.number - b.number)
  } else {
    chapters = chapters.sort((a, b) => b.number - a.number)
  }

  return { ...group, chapters }
})

const totalChapterCount = computed(() => {
  if (!groupedByScanlator.value.length) return 0
  return Math.max(...groupedByScanlator.value.map(group => group.chapters.length))
})

const avgPages = computed(() => {
  const chapters = activeGroup.value?.chapters
  if (!chapters || !chapters.length) return 0
  const total = chapters.reduce((sum, c) => sum + (c.pageCount || 0), 0)
  return Math.round(total / chapters.length)
})

const totalPages = computed(() => {
  if (!activeGroup.value || !activeGroup.value.chapters.length) return 1
  return Math.max(1, Math.ceil(activeGroup.value.chapters.length / perPage))
})

const paginatedChapters = computed(() => {
  if (!activeGroup.value) return []
  const start = (currentPage.value - 1) * perPage
  return activeGroup.value.chapters.slice(start, start + perPage)
})

const pageItems = computed(() => {
  const total = totalPages.value
  const current = currentPage.value
  const items = []

  if (total <= 7) {
    for (let page = 1; page <= total; page++) items.push({ type: 'page', value: page })
    return items
  }

  items.push({ type: 'page', value: 1 })
  if (current > 4) items.push({ type: 'ellipsis', key: 'start' })

  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)
  for (let page = start; page <= end; page++) items.push({ type: 'page', value: page })

  if (current < total - 3) items.push({ type: 'ellipsis', key: 'end' })
  items.push({ type: 'page', value: total })

  return items
})

const selectScanlator = (scanId) => {
  activeScanId.value = scanId
  currentPage.value = 1
}

const goToPage = (page) => {
  if (page < 1 || page > totalPages.value) return
  currentPage.value = page
}

const goToPrevPage = () => goToPage(currentPage.value - 1)
const goToNextPage = () => goToPage(currentPage.value + 1)

const handleRead = () => {
  if (!activeGroup.value?.chapters?.length) return
  const firstChapter = [...activeGroup.value.chapters].sort((a, b) => a.number - b.number)[0]
  navigateTo(`/manga/${mangaId.value}/${firstChapter.id}`)
}

const toggleDropdown = () => {
  dropdownOpen.value = !dropdownOpen.value
}

const { setWatchlistStatus, removeFromWatchlist } = useWatchlist()

const selectStatus = async (status) => {
  selectedStatus.value = status
  dropdownOpen.value = false
  
  if (manga.value) {
    const apiStatus = apiStatusMap[status]
    if (apiStatus) {
      const mediaItem = {
        id: manga.value.id,
        title: manga.value.title,
        cover: manga.value.cover || fallbackPoster.value,
        type: 'MANGA',
        isManga: true
      }
      await setWatchlistStatus(mediaItem, apiStatus)
    }
  }
}

const removeFromList = async () => {
  dropdownOpen.value = false
  if (manga.value) {
    const mediaItem = { id: manga.value.id }
    await removeFromWatchlist(mediaItem)
  }
  selectedStatus.value = ''
}

const openShareDialog = () => {
  shareDialogOpen.value = true
}

const closeShareDialog = () => {
  shareDialogOpen.value = false
  copied.value = false
}

const shareToX = () => {
  const text = encodeURIComponent(`Check out ${manga.value?.title || ''} on Kuroto!`)
  const url = encodeURIComponent(shareUrl.value)
  window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank', 'noopener,noreferrer')
}

const shareToFacebook = () => {
  const url = encodeURIComponent(shareUrl.value)
  window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank', 'noopener,noreferrer')
}

const shareToWhatsApp = () => {
  const text = encodeURIComponent(`Check out ${manga.value?.title || ''} on Kuroto! ${shareUrl.value}`)
  window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener,noreferrer')
}

const shareToTelegram = () => {
  const text = encodeURIComponent(`Check out ${manga.value?.title || ''} on Kuroto!`)
  const url = encodeURIComponent(shareUrl.value)
  window.open(`https://t.me/share/url?url=${url}&text=${text}`, '_blank', 'noopener,noreferrer')
}

const copyShareLink = async () => {
  try {
    await navigator.clipboard.writeText(shareUrl.value)
    copied.value = true
    setTimeout(() => { copied.value = false }, 2000)
  } catch (err) {
    console.error('Failed to copy link:', err)
  }
}

const handleShareEscape = (event) => {
  if (event.key === 'Escape') closeShareDialog()
}

watch(shareDialogOpen, (open) => {
  if (open) {
    window.addEventListener('keydown', handleShareEscape)
  } else {
    window.removeEventListener('keydown', handleShareEscape)
  }
})

const formatReleaseDate = (timestamp) => {
  if (!timestamp) return 'N/A'
  return new Date(timestamp).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

const handleClickOutside = (event) => {
  if (dropdownRef.value && !dropdownRef.value.contains(event.target)) {
    dropdownOpen.value = false
  }
}

onMounted(() => {
  fetchMangaData()
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.genre-tag {
  background: color-mix(in oklch, var(--primary) 12%, transparent);
  color: var(--primary);
}
.genre-tag:hover {
  background: color-mix(in oklch, var(--primary) 22%, transparent);
}
.scanlator-active {
  background: var(--primary) !important;
  color: white !important;
}
</style>
