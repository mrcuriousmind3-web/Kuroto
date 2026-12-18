<template>
  <div class="pt-20 text-[var(--foreground)]">
    <div v-if="error" class="px-4 py-16 text-center text-sm text-[var(--muted-foreground)] sm:px-6">
      Couldn't load the home feed. Please try again shortly.
    </div>

    <template v-else>
      <!-- ================= Hero (Apple TV+ Framed Theater) ================= -->
      <section class="mx-auto max-w-[1640px] px-3 pt-2 pb-6 sm:px-6">
        <div
          v-if="pending"
          class="h-[62vh] w-full animate-pulse rounded-[28px] bg-[var(--apple-fill)] sm:h-[58vh] lg:h-[66vh]"
        />
        <div
          v-else
          aria-label="Hero carousel"
          class="relative h-[62vh] w-full overflow-hidden rounded-[28px] shadow-[var(--apple-shadow-popover)] ring-1 ring-black/10 dark:ring-white/10 select-none sm:h-[58vh] lg:h-[66vh] cursor-grab touch-pan-y bg-[#0b0b0f]"
          :class="heroDragging && 'cursor-grabbing'"
          role="region"
          @mouseenter="heroPaused = true"
          @mouseleave="heroPaused = false"
          @pointerdown="onHeroDragStart"
          @pointermove="onHeroDragMove"
          @pointerup="onHeroDragEnd"
          @pointercancel="onHeroDragEnd"
          @pointerleave="onHeroDragEnd"
        >
          <template v-for="(anime, index) in heroSlides" :key="anime.id">
            <div
              aria-hidden="true"
              class="absolute inset-0 hidden bg-cover bg-center sm:block"
              :style="{
                backgroundImage: `url(${anime.bannerImage || anime.coverImage?.extraLarge})`,
                opacity: index === heroActive ? 1 : 0,
                transition: 'opacity 700ms ease-in-out',
              }"
            >
              <div class="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/10" />
              <div class="absolute inset-0 bg-gradient-to-r from-black/80 via-black/30 to-transparent" />
            </div>
            <div
              aria-hidden="true"
              class="absolute inset-0 bg-cover bg-top sm:hidden"
              :style="{
                backgroundImage: `url(${anime.coverImage?.extraLarge})`,
                opacity: index === heroActive ? 1 : 0,
                transition: 'opacity 700ms ease-in-out',
              }"
            >
              <div class="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-black/25" />
            </div>
          </template>

          <div class="absolute right-0 bottom-0 left-0 p-6 sm:p-10 lg:p-14">
            <div
              v-for="(anime, index) in heroSlides"
              :key="anime.id"
              :aria-hidden="index !== heroActive"
              class="absolute right-6 bottom-6 left-6 max-w-2xl text-center sm:right-10 sm:bottom-10 sm:left-10 sm:text-left lg:right-14 lg:bottom-14 lg:left-14"
              :style="{
                opacity: index === heroActive ? 1 : 0,
                transform: index === heroActive ? 'translateY(0px)' : 'translateY(12px)',
                transition: 'opacity 500ms ease-out 150ms, transform 500ms ease-out 150ms',
                pointerEvents: index === heroActive ? 'auto' : 'none',
              }"
            >
              <div class="mb-3 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <span
                  v-if="formatScore(anime.meanScore)"
                  class="rounded-full border border-white/15 bg-black/55 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md"
                >
                  ★ {{ formatScore(anime.meanScore) }}
                </span>
                <span
                  v-for="genre in anime.genres?.slice(0, 2)"
                  :key="genre"
                  class="rounded-full border border-white/15 bg-black/45 px-3 py-1 text-xs font-medium text-white/90 backdrop-blur-md"
                >
                  {{ genre }}
                </span>
              </div>

              <h1
                v-if="!anime.logo || failedLogos.has(anime.id)"
                class="mb-3 line-clamp-1 text-2xl leading-tight font-bold tracking-tight text-white sm:text-4xl lg:text-5xl drop-shadow-md"
              >
                {{ getAnimeTitle(anime.title) }}
              </h1>
              <img
                v-else
                :src="anime.logo"
                :alt="getAnimeTitle(anime.title)"
                class="clearart-shadow mx-auto mb-3 h-24 w-auto max-w-full object-contain sm:mx-0 sm:h-28 lg:h-30"
                @error="onLogoError(anime.id)"
              >

              <p v-if="getAnimeDescription(anime.description)" class="mx-auto mb-5 line-clamp-2 sm:line-clamp-3 max-w-xl text-sm text-white/85 sm:mx-0 sm:text-base">
                {{ getAnimeDescription(anime.description) }}
              </p>

              <div class="mt-4 flex items-center justify-center gap-3 sm:justify-start">
                <NuxtLink
                  :to="getHeroWatchLink(anime.id)"
                  class="apple-btn-primary rounded-full px-6 py-2.5 text-sm font-semibold sm:px-7 sm:py-3"
                >
                  <svg
                    aria-hidden="true"
                    class="size-4 fill-current"
                    viewBox="0 0 24 24"
                  >
                    <path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" />
                  </svg>
                  <span>Watch Now</span>
                </NuxtLink>

                <NuxtLink
                  :to="`/anime/${anime.id}`"
                  class="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/15 px-6 py-2.5 text-sm font-semibold text-white backdrop-blur-xl transition-all hover:bg-white/25 active:scale-95 sm:px-7 sm:py-3"
                >
                  <svg
                    aria-hidden="true"
                    class="size-4"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    viewBox="0 0 24 24"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 16v-4" />
                    <path d="M12 8h.01" />
                  </svg>
                  <span>Details</span>
                </NuxtLink>
              </div>
            </div>
          </div>

          <!-- Corner Carousel Controls -->
          <div class="absolute top-4 right-4 z-40 flex gap-2 sm:top-auto sm:bottom-16 sm:right-10">
            <button
              aria-label="Previous slide"
              class="flex size-9 items-center justify-center rounded-full border border-white/20 bg-black/45 text-white backdrop-blur-xl transition-all hover:bg-black/70 active:scale-95"
              @click="heroPrev"
            >
              <svg aria-hidden="true" class="size-4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
            <button
              aria-label="Next slide"
              class="flex size-9 items-center justify-center rounded-full border border-white/20 bg-black/45 text-white backdrop-blur-xl transition-all hover:bg-black/70 active:scale-95"
              @click="heroNext"
            >
              <svg aria-hidden="true" class="size-4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>

          <div class="absolute right-6 bottom-6 hidden items-center gap-1.5 sm:right-10 sm:bottom-10 sm:flex">
            <button
              v-for="(anime, index) in heroSlides"
              :key="anime.id"
              :aria-label="`Go to ${getAnimeTitle(anime.title)}`"
              class="h-1.5 rounded-full bg-white/35 transition-[width,background-color] duration-300 hover:bg-white/60"
              :class="index === heroActive ? 'w-7 !bg-white' : 'w-1.5'"
              @click="heroActive = index"
            />
          </div>
        </div>
      </section>

      <!-- ================= Home Quick Search Bar ================= -->
      <HomeSearchBar />

      <!-- ================= Main content + sidebar ================= -->
      <div class="mx-auto grid max-w-[1640px] grid-cols-1 gap-7 px-4 sm:px-6 lg:grid-cols-12">
        <div class="space-y-10 lg:col-span-8 xl:col-span-9">
          <!-- Continue Watching Carousel Section -->
          <section v-if="continueWatchingList.length > 0">
            <div class="mb-4 flex items-center justify-between">
              <div class="flex items-center gap-2.5">
                <div class="h-5 w-1.5 rounded-full bg-primary"></div>
                <h2 class="text-xl font-bold tracking-tight text-[var(--foreground)] sm:text-2xl">Continue Watching</h2>
              </div>
              <NuxtLink
                to="/continue-watching"
                class="rounded-full px-3 py-1 text-xs font-semibold text-[var(--muted-foreground)] transition-colors hover:bg-[var(--apple-fill)] hover:text-primary"
              >
                View all →
              </NuxtLink>
            </div>

            <div data-slot="carousel" class="relative -ml-4" role="region" aria-roledescription="carousel">
              <div data-slot="carousel-content" class="overflow-hidden">
                <div class="flex -ms-4 ml-0 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory pb-2" data-embla-container="">
                  <div
                    v-for="anime in continueWatchingList"
                    :key="anime.id"
                    data-slot="carousel-item"
                    role="group"
                    aria-roledescription="slide"
                    class="min-w-0 shrink-0 grow-0 ps-4 basis-[55%] pl-4 sm:basis-[44%] md:basis-1/3 lg:basis-1/4 snap-start"
                    data-embla-slide=""
                  >
                    <NuxtLink :to="continueLink(anime)" class="group/cw relative block select-none">
                      <div class="relative cursor-pointer">
                        <div class="relative aspect-video overflow-hidden rounded-2xl shadow-[var(--apple-shadow)] ring-1 ring-black/10 dark:ring-white/10">
                          <img
                            loading="lazy"
                            decoding="async"
                            :src="anime.coverImage?.large || anime.cover"
                            class="h-full w-full transform object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/cw:scale-105 opacity-100"
                            :alt="getAnimeTitle(anime.title)"
                          >
                          <div class="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />

                          <div class="absolute inset-0 flex items-center justify-center bg-black/35 opacity-0 backdrop-blur-[2px] transition-opacity duration-300 group-hover/cw:opacity-100">
                            <span class="flex size-11 items-center justify-center rounded-full bg-primary text-white shadow-lg shadow-primary/40">
                              <svg class="h-5 w-5 translate-x-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"></path></svg>
                            </span>
                          </div>

                          <div class="absolute top-2 left-2 rounded-full bg-black/60 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-md">
                            {{ anime.type === 'manga' ? 'CH' : 'EP' }} {{ anime.ch || anime.currentEpisode || (anime.progress + 1) }}
                          </div>

                          <button
                            type="button"
                            @click.prevent="removeContinueWatching(anime)"
                            class="absolute top-2 right-2 flex size-7 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md transition-all duration-200 hover:bg-primary md:opacity-0 md:group-hover/cw:opacity-100"
                            aria-label="Remove from continue watching"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                              <path d="M18 6 6 18"></path><path d="m6 6 12 12"></path>
                            </svg>
                          </button>

                          <div class="absolute right-0 bottom-0 left-0 h-1 bg-white/25">
                            <div class="h-full bg-primary transition-[width] duration-500" :style="{ width: `${anime.progressPercentage}%` }"></div>
                          </div>

                          <div class="absolute right-2 bottom-2.5 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">
                            {{ anime.timeString }}
                          </div>
                        </div>
                        <h3 class="mt-2 truncate text-sm font-semibold text-[var(--foreground)] transition-colors group-hover/cw:text-primary">
                          {{ getAnimeTitle(anime.title) }}
                        </h3>
                      </div>
                    </NuxtLink>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section v-for="section in gridSections" :key="section.key">
            <div class="mb-4 flex items-center justify-between">
              <div class="flex items-center gap-2.5">
                <div class="h-5 w-1.5 rounded-full bg-primary" />
                <h2 class="text-xl font-bold tracking-tight text-[var(--foreground)] sm:text-2xl">
                  {{ section.title }}
                </h2>
              </div>
              <div class="flex items-center gap-1.5">
                <button
                  aria-label="Previous"
                  class="apple-pill flex size-8 items-center justify-center !p-0 disabled:pointer-events-none disabled:opacity-35"
                  :disabled="pages[section.key] === 0"
                  @click="pages[section.key]--"
                >
                  <svg aria-hidden="true" class="size-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">
                    <path d="m15 18-6-6 6-6" />
                  </svg>
                </button>
                <button
                  aria-label="Next"
                  class="apple-pill flex size-8 items-center justify-center !p-0 disabled:pointer-events-none disabled:opacity-35"
                  :disabled="pages[section.key] >= pageCount(section) - 1"
                  @click="pages[section.key]++"
                >
                  <svg aria-hidden="true" class="size-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                </button>
              </div>
            </div>

            <div class="relative">
              <div class="grid select-none grid-cols-2 gap-4 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-6">
                <div v-for="anime in pagedItems(section)" :key="anime.id" class="mb-4">
                  <MediaCard
                    :media="anime"
                    :is-flipped="flippedId === anime.id"
                    @toggle-flip="toggleFlip"
                  />
                </div>
              </div>

              <p v-if="!section.items.length" class="py-10 text-center text-sm text-[var(--muted-foreground)]">
                Nothing to show right now.
              </p>
            </div>
          </section>
        </div>

        <!-- ---- Right: Apple Maps Inspector Place Cards ---- -->
        <div class="hidden space-y-6 md:col-span-4 md:block xl:col-span-3">
          <!-- Top Trending -->
          <div class="apple-sheet rounded-[24px] p-5 min-h-[480px]">
            <div class="mb-4 flex items-center justify-between gap-2 border-b border-[var(--border)] pb-3.5">
              <h2 class="text-lg font-bold tracking-tight text-[var(--foreground)]">Top Trending</h2>
              <div class="apple-segmented">
                <button
                  v-for="range in trendingRanges"
                  :key="range.key"
                  class="apple-segment !px-2.5 !py-1 !text-[11px]"
                  :class="{ 'is-active': trendingRange === range.key }"
                  @click="trendingRange = range.key"
                >
                  {{ range.label }}
                </button>
              </div>
            </div>

            <div class="space-y-2.5">
              <div v-for="(anime, index) in trendingList" :key="anime.id">
                <button
                  class="group relative flex w-full items-center gap-3 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--apple-surface-subtle)] p-2.5 text-left transition-all duration-300 hover:-translate-y-0.5 hover:bg-[var(--apple-surface-strong)] hover:shadow-[var(--apple-shadow)]"
                  :style="{ '--hover-color': posterColors[anime.id] || 'var(--primary)' }"
                  @click="navigateTo(`/anime/${anime.id}`)"
                >
                  <div
                    class="flex size-8 shrink-0 items-center justify-center rounded-xl text-sm font-bold transition-colors"
                    :class="index < 3 ? 'bg-primary text-white shadow-sm shadow-primary/25' : 'bg-[var(--apple-fill)] text-[var(--muted-foreground)] group-hover:text-primary'"
                  >
                    {{ index + 1 }}
                  </div>

                  <div class="h-14 w-10 shrink-0 overflow-hidden rounded-lg bg-[var(--apple-fill)] ring-1 ring-black/10 dark:ring-white/10">
                    <img
                      v-if="anime.coverImage?.large || anime.bannerImage"
                      :src="anime.coverImage?.large || anime.bannerImage"
                      :alt="getAnimeTitle(anime.title)"
                      class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>

                  <div class="flex min-w-0 flex-1 flex-col gap-1">
                    <h3 class="line-clamp-1 text-sm font-semibold text-[var(--foreground)] transition-colors group-hover:text-primary">
                      {{ getAnimeTitle(anime.title) }}
                    </h3>
                    <div class="flex flex-wrap items-center gap-2 text-xs">
                      <span
                        v-if="formatScore(anime.meanScore)"
                        class="flex items-center gap-1 font-semibold text-amber-500 dark:text-amber-400"
                      >
                        ★ {{ formatScore(anime.meanScore) }}
                      </span>
                      <span v-if="anime.genres?.[0]" class="truncate text-[var(--muted-foreground)]">
                        {{ anime.genres[0] }}
                      </span>
                    </div>
                  </div>

                  <div class="flex size-7 shrink-0 items-center justify-center rounded-full bg-[var(--apple-fill)] text-[var(--muted-foreground)] opacity-0 transition-all duration-200 group-hover:text-primary group-hover:opacity-100">
                    <svg class="size-3.5 translate-x-0.5 fill-current" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </div>
                </button>
              </div>

              <p v-if="!trendingList.length" class="py-6 text-center text-xs text-[var(--muted-foreground)]">
                Nothing trending yet.
              </p>
            </div>
          </div>

          <!-- Airing Schedule Card -->
          <div class="apple-sheet rounded-[24px] p-5">
            <div class="mb-4 flex items-center justify-between border-b border-[var(--border)] pb-4">
              <button
                aria-label="Previous day"
                class="apple-pill flex size-8 items-center justify-center !p-0 disabled:pointer-events-none disabled:opacity-35"
                :disabled="selectedDayOffset === 0"
                @click="selectedDayOffset = Math.max(0, selectedDayOffset - 1)"
              >
                <svg aria-hidden="true" class="size-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">
                  <path d="m15 18-6-6 6-6" />
                </svg>
              </button>

              <div class="flex items-center gap-2.5">
                <button
                  v-for="day in visibleScheduleDays"
                  :key="day.offset"
                  class="group flex cursor-pointer flex-col items-center gap-1 focus:outline-none"
                  @click="selectedDayOffset = day.offset"
                >
                  <span
                    class="text-[10px] font-bold tracking-wider uppercase transition-colors"
                    :class="day.offset === selectedDayOffset ? 'text-primary' : 'text-[var(--muted-foreground)] group-hover:text-[var(--foreground)]'"
                  >
                    {{ day.weekday }}
                  </span>
                  <span
                    class="flex h-8 w-14 items-center justify-center rounded-xl text-xs font-bold transition-all duration-200"
                    :class="day.offset === selectedDayOffset
                      ? 'bg-primary text-white shadow-md shadow-primary/25'
                      : 'bg-[var(--apple-fill)] text-[var(--foreground)] group-hover:bg-[var(--apple-fill-hover)]'"
                  >
                    {{ day.date }}
                  </span>
                </button>
              </div>

              <button
                aria-label="Next day"
                class="apple-pill flex size-8 items-center justify-center !p-0 disabled:pointer-events-none disabled:opacity-35"
                :disabled="selectedDayOffset === WEEK_LENGTH - 1"
                @click="selectedDayOffset = Math.min(WEEK_LENGTH - 1, selectedDayOffset + 1)"
              >
                <svg aria-hidden="true" class="size-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>
            </div>

            <div class="relative min-h-[50px]">
              <div class="space-y-1">
                <template v-for="(item, i) in visibleDaySchedule" :key="item.id">
                  <div v-if="i === nowMarkerIndex" aria-hidden="true" class="relative z-20 my-1 flex items-center gap-2 px-1">
                    <div class="size-2 rounded-full bg-primary shadow-[0_0_8px_rgba(var(--primary-rgb),0.7)]" />
                    <div class="h-[1px] flex-1 bg-gradient-to-r from-primary/80 to-transparent" />
                  </div>

                  <NuxtLink
                    :to="`/anime/${item.id}`"
                    class="group flex h-[40px] items-center justify-between rounded-xl px-2.5 transition-all duration-200 hover:bg-[var(--apple-fill)]"
                  >
                    <div class="flex h-full min-w-0 flex-1 items-center">
                      <span
                        class="w-12 shrink-0 text-right font-mono text-[12px] font-medium transition-colors"
                        :class="isPastAiring(item.airingAt) ? 'text-[var(--muted-foreground)] opacity-60' : 'text-[var(--muted-foreground)] group-hover:text-primary'"
                      >
                        {{ formatAirTime(item.airingAt) }}
                      </span>
                      <div class="relative flex h-full w-6 shrink-0 items-center justify-center">
                        <div
                          class="h-full w-[1px]"
                          :class="isPastAiring(item.airingAt) ? 'bg-primary/40' : 'bg-[var(--border)]'"
                        />
                        <div
                          class="absolute size-1.5 rounded-full transition-transform group-hover:scale-125 group-hover:bg-primary"
                          :class="isPastAiring(item.airingAt) ? 'bg-primary/60' : 'bg-[var(--muted-foreground)]/40'"
                        />
                      </div>
                      <span
                        class="truncate text-[13px] font-medium transition-colors"
                        :class="isPastAiring(item.airingAt) ? 'text-[var(--muted-foreground)]' : 'text-[var(--foreground)] group-hover:text-primary'"
                      >
                        {{ getAnimeTitle(item.title) }}
                      </span>
                    </div>

                    <div
                      class="ml-3 flex shrink-0 items-center gap-1.5"
                      :class="isPastAiring(item.airingAt) && 'opacity-55 group-hover:opacity-100'"
                    >
                      <span
                        v-if="item.genres?.[0]"
                        class="hidden rounded-full bg-[var(--apple-fill)] px-2 py-0.5 text-[10px] font-semibold text-[var(--muted-foreground)] xl:inline-block"
                      >
                        {{ item.genres[0] }}
                      </span>
                      <span class="font-mono text-[11px] font-semibold text-[var(--muted-foreground)] group-hover:text-primary">
                        EP {{ item.episode }}
                      </span>
                    </div>
                  </NuxtLink>
                </template>

                <p v-if="!selectedDaySchedule.length" class="py-6 text-center text-xs text-[var(--muted-foreground)]">
                  Nothing airing that day.
                </p>
              </div>
            </div>

            <div class="mt-3 flex items-center justify-between border-t border-[var(--border)] pt-3">
              <span class="font-mono text-[11px] text-[var(--muted-foreground)]">{{ nowLabel }}</span>
              <button
                v-if="selectedDaySchedule.length > SCHEDULE_COLLAPSED_LIMIT"
                class="flex cursor-pointer items-center gap-1 text-xs font-semibold text-[var(--muted-foreground)] transition-colors hover:text-primary"
                @click="scheduleExpanded = !scheduleExpanded"
              >
                <span>{{ scheduleExpanded ? 'Less' : 'More' }}</span>
                <svg
                  aria-hidden="true"
                  class="size-3.5 transition-transform duration-300"
                  :class="scheduleExpanded && 'rotate-180'"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  viewBox="0 0 24 24"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="h-10" />
    </template>
  </div>
</template>

<script setup>
import HomeSearchBar from '~/components/HomeSearchBar.vue'
import { useAuth } from '~/composables/useAuth'

useHead({ title: 'Home — Kuroto' })

function getAnimeTitle(title) {
  if (typeof title === 'string') return title
  return title?.english || title?.userPreferred || title?.romaji || 'Untitled'
}
function formatScore(meanScore) {
  if (meanScore === null || meanScore === undefined) return null
  return (meanScore / 10).toFixed(1)
}
function getAnimeDescription(description) {
  if (!description) return ''
  return description
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}
function formatAirTime(unixSeconds) {
  if (!unixSeconds) return '--:--'
  return new Date(unixSeconds * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

const { data, pending, error } = await useFetch('/api/home')
const { loggedIn, anilistConnected, init: initAuth } = useAuth()
const { hydrateRemote } = useWatchlist()
const continueWatchingList = ref([])

function buildContinueWatching() {
  const { getLocalData } = useProgressSync()
  const localData = getLocalData()
  const { entries } = useWatchlist()

  const list = []
  if (loggedIn.value) {
    list.push(...Object.values(entries.value)
      .filter(e => e.watchlistStatus === 'watching')
      .map(e => {
        const total = e.totalEpisodes || 0
        const prog = e.progress || 0
        const saved = localData[String(e.id)]
        const currentEp = saved?.currentEpisode || (prog + 1)

        let percentage = total > 0 ? Math.min((prog / total) * 100, 100) : (prog > 0 ? 50 : 0)
        let timeString = '0:00'

        if (saved && saved.time >= 0) {
          const m = Math.floor(saved.time / 60)
          const s = Math.floor(saved.time % 60).toString().padStart(2, '0')
          timeString = `${m}:${s}`
          if (saved.duration > 0) {
            percentage = (saved.time / saved.duration) * 100
          }
        }

        return {
          ...e,
          progressPercentage: percentage,
          currentEpisode: currentEp,
          timeString,
          coverImage: { large: e.cover }
        }
      }))
  }

  const localEntries = Object.values(localData)
    .filter(item => item.type !== 'manga' && !anilistConnected.value)
    .map(item => ({
      ...item,
      id: item.id,
      title: item.extraData?.title || 'Untitled',
      cover: item.extraData?.cover || '',
      coverImage: { large: item.extraData?.cover || '' },
      progressPercentage: item.duration > 0 ? (item.time / item.duration) * 100 : 0,
      timeString: item.time >= 0 ? `${Math.floor(item.time / 60)}:${Math.floor(item.time % 60).toString().padStart(2, '0')}` : '0:00'
    }))
  const seen = new Set(list.map(item => `${item.type || 'anime'}:${item.id}`))
  continueWatchingList.value = [...list, ...localEntries.filter(item => !seen.has(`${item.type}:${item.id}`))]
}

async function onAccountHydrated() {
  await hydrateRemote()
  buildContinueWatching()
}

onMounted(async () => {
  await initAuth()
  await hydrateRemote()
  buildContinueWatching()
  if (typeof window !== 'undefined') {
    window.addEventListener('kuroto:account-hydrated', onAccountHydrated)
  }
})

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('kuroto:account-hydrated', onAccountHydrated)
  }
})

function continueLink(item) {
  return item.type === 'manga'
    ? `/manga/${item.id}/${item.extraData?.chId || item.ch || item.progress || 1}`
    : `/anime/${item.id}/${item.currentEpisode || (item.progress + 1)}`
}

async function removeContinueWatching(item) {
  const { removeProgress } = useProgressSync()
  await removeProgress({ type: item.type || 'anime', id: item.id })
  continueWatchingList.value = continueWatchingList.value.filter(anime => !(anime.id === item.id && (anime.type || 'anime') === (item.type || 'anime')))
}

const heroSlides = computed(() => (data.value?.trending?.day ?? []).slice(0, 10))
const heroActive = ref(0)
const heroPaused = ref(false)
let heroTimer = null

const failedLogos = ref(new Set())
function onLogoError(id) {
  failedLogos.value = new Set(failedLogos.value).add(id)
}

function heroNext() {
  if (!heroSlides.value.length) return
  heroActive.value = (heroActive.value + 1) % heroSlides.value.length
}
function heroPrev() {
  if (!heroSlides.value.length) return
  heroActive.value = (heroActive.value - 1 + heroSlides.value.length) % heroSlides.value.length
}

onMounted(() => {
  heroTimer = setInterval(() => {
    if (!heroPaused.value) heroNext()
  }, 6000)
})
onBeforeUnmount(() => {
  if (heroTimer) clearInterval(heroTimer)
})

const heroDragging = ref(false)
const HERO_DRAG_THRESHOLD = 60
let heroDragStartX = 0

function getHeroWatchLink(animeId) {
  const { getLocalData } = useProgressSync()
  const saved = getLocalData()[String(animeId)]
  
  let targetEp = 1
  if (saved) {
    if (saved.currentEpisode) {
      targetEp = saved.currentEpisode
    } else {
      targetEp = Math.max(1, saved.progress + 1)
    }
  }
  return `/anime/${animeId}/${targetEp}`
}
let heroDragMoved = false

function onHeroDragStart(evt) {
  if (evt.target?.closest?.('a, button')) return
  heroDragging.value = true
  heroDragMoved = false
  heroDragStartX = evt.clientX
  heroPaused.value = true
}
function onHeroDragMove(evt) {
  if (!heroDragging.value) return
  if (Math.abs(evt.clientX - heroDragStartX) > 5) heroDragMoved = true
}
function onHeroDragEnd(evt) {
  if (!heroDragging.value) return
  const delta = evt.clientX - heroDragStartX
  if (heroDragMoved && Math.abs(delta) > HERO_DRAG_THRESHOLD) {
    if (delta < 0) heroNext()
    else heroPrev()
  }
  heroDragging.value = false
  heroPaused.value = false
}

const gridSections = computed(() => [
  { key: 'latestUpdates', title: 'Latest Episodes', items: data.value?.latestUpdates ?? [] },
  { key: 'topRated', title: 'Top Rated', items: data.value?.topRated ?? [] },
  { key: 'upcoming', title: 'Upcoming', items: data.value?.upcoming ?? [] }
])
const PAGE_SIZE = 12
const pages = reactive({ latestUpdates: 0, topRated: 0, upcoming: 0 })

function pageCount(section) {
  return Math.max(1, Math.ceil(section.items.length / PAGE_SIZE))
}
function pagedItems(section) {
  const { getLocalData } = useProgressSync()
  const localData = getLocalData()
  const start = pages[section.key] * PAGE_SIZE
  return section.items.slice(start, start + PAGE_SIZE).map(item => {
    const localEntry = localData[String(item.id)]
    const watchlistStatusMap = {
      'Watching': 'watching',
      'Planning': 'planning',
      'Completed': 'completed',
      'Paused': 'paused',
      'Dropped': 'dropped'
    }
    const rawStatus = localEntry?.status
    const watchlistStatus = rawStatus ? (watchlistStatusMap[rawStatus] || rawStatus.toLowerCase()) : undefined
    return {
      id: item.id,
      href: `/anime/${item.id}`,
      title: getAnimeTitle(item.title),
      cover: item.coverImage?.large,
      score: formatScore(item.meanScore),
      ageRating: item.genres?.[0],
      format: item.genres?.slice(0, 2).join(' · ') || '—',
      totalEpisodes: item.episodes,
      nextAiringEpisode: item.nextAiringEpisode,
      status: item.status,
      watchlistStatus
    }
  })
}

const flippedId = ref(null)
function toggleFlip(id) {
  flippedId.value = flippedId.value === id ? null : id
}

const trendingRanges = [
  { key: 'day', label: 'Day' },
  { key: 'week', label: 'Week' },
  { key: 'month', label: 'Month' },
]
const trendingRange = ref('day')
const trendingList = computed(() => data.value?.trending?.[trendingRange.value] ?? [])

const posterColors = reactive({})

function rgbToHsl(r, g, b) {
  r /= 255
  g /= 255
  b /= 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  let h = 0
  let s = 0
  const d = max - min
  if (d !== 0) {
    s = d / (1 - Math.abs(2 * l - 1))
    switch (max) {
      case r:
        h = ((g - b) / d) % 6
        break
      case g:
        h = (b - r) / d + 2
        break
      default:
        h = (r - g) / d + 4
    }
    h *= 60
    if (h < 0) h += 360
  }
  return { h, s, l }
}

function hslToRgb(h, s, l) {
  const c = (1 - Math.abs(2 * l - 1)) * s
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = l - c / 2
  let r = 0
  let g = 0
  let b = 0
  if (h < 60) [r, g, b] = [c, x, 0]
  else if (h < 120) [r, g, b] = [x, c, 0]
  else if (h < 180) [r, g, b] = [0, c, x]
  else if (h < 240) [r, g, b] = [0, x, c]
  else if (h < 300) [r, g, b] = [x, 0, c]
  else [r, g, b] = [c, 0, x]
  return {
    r: Math.round((r + m) * 255),
    g: Math.round((g + m) * 255),
    b: Math.round((b + m) * 255),
  }
}

function extractDominantColor(imageUrl) {
  return new Promise((resolve) => {
    if (!imageUrl || !import.meta.client) {
      resolve(null)
      return
    }
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      try {
        const size = 32
        const canvas = document.createElement('canvas')
        canvas.width = size
        canvas.height = size
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, size, size)
        const { data: pixels } = ctx.getImageData(0, 0, size, size)

        const buckets = new Map()
        for (let i = 0; i < pixels.length; i += 4) {
          const r = pixels[i]
          const g = pixels[i + 1]
          const b = pixels[i + 2]
          const a = pixels[i + 3]
          if (a < 200) continue

          const max = Math.max(r, g, b)
          const min = Math.min(r, g, b)
          const lightness = (max + min) / 2
          if (lightness > 250 || lightness < 90) continue

          const key = `${r >> 4}-${g >> 4}-${b >> 4}`
          const bucket = buckets.get(key) || { r: 0, g: 0, b: 0, count: 0 }
          bucket.r += r
          bucket.g += g
          bucket.b += b
          bucket.count += 1
          buckets.set(key, bucket)
        }

        let best = null
        let bestScore = -1
        for (const bucket of buckets.values()) {
          if (bucket.count < 3) continue
          const r = bucket.r / bucket.count
          const g = bucket.g / bucket.count
          const b = bucket.b / bucket.count
          const { s, l } = rgbToHsl(r, g, b)
          const lightnessWeight = Math.max(0.15, 1 - Math.abs(l - 0.72) * 1.6)
          const score = bucket.count * Math.pow(s, 1.4) * lightnessWeight
          if (score > bestScore) {
            bestScore = score
            best = { r, g, b }
          }
        }

        if (!best) {
          resolve(null)
          return
        }

        const hsl = rgbToHsl(best.r, best.g, best.b)
        const vibrant = hslToRgb(
          hsl.h,
          Math.min(1, hsl.s * 1.15 + 0.2),
          Math.min(0.82, Math.max(0.62, hsl.l))
        )
        resolve(`rgb(${vibrant.r}, ${vibrant.g}, ${vibrant.b})`)
      } catch {
        resolve(null)
      }
    }
    img.onerror = () => resolve(null)
    img.src = imageUrl
  })
}

async function ensurePosterColors(list) {
  for (const anime of list) {
    if (!anime?.id || anime.id in posterColors) continue
    const source = anime.bannerImage || anime.coverImage?.large
    const color = await extractDominantColor(source)
    posterColors[anime.id] = color
  }
}

watch(trendingList, (list) => ensurePosterColors(list), { immediate: true })

const sortedSchedule = computed(() => [...(data.value?.schedule ?? [])].sort((a, b) => a.airingAt - b.airingAt))

const WEEK_LENGTH = 7
const VISIBLE_DAY_TILES = 3
const SCHEDULE_COLLAPSED_LIMIT = 8

function mondayOf(date) {
  const daysSinceMonday = (date.getDay() + 6) % 7
  const monday = new Date(date)
  monday.setHours(0, 0, 0, 0)
  monday.setDate(monday.getDate() - daysSinceMonday)
  return monday
}

const weekStart = mondayOf(new Date())
const weekDays = computed(() => {
  return Array.from({ length: WEEK_LENGTH }, (_, offset) => {
    const start = new Date(weekStart)
    start.setDate(start.getDate() + offset)
    const startSec = Math.floor(start.getTime() / 1000)
    return {
      offset,
      weekday: start.toLocaleDateString([], { weekday: 'short' }).toUpperCase(),
      date: start.getDate(),
      startSec,
      endSec: startSec + 86400,
    }
  })
})

const todayOffset = (new Date().getDay() + 6) % 7

const selectedDayOffset = ref(todayOffset)
const dayWindowStart = computed(() =>
  Math.min(Math.max(selectedDayOffset.value - 1, 0), WEEK_LENGTH - VISIBLE_DAY_TILES)
)
const visibleScheduleDays = computed(() =>
  weekDays.value.slice(dayWindowStart.value, dayWindowStart.value + VISIBLE_DAY_TILES)
)

const selectedDaySchedule = computed(() => {
  const day = weekDays.value[selectedDayOffset.value]
  if (!day) return []
  return sortedSchedule.value.filter((item) => item.airingAt >= day.startSec && item.airingAt < day.endSec)
})

const scheduleExpanded = ref(false)
const visibleDaySchedule = computed(() =>
  scheduleExpanded.value ? selectedDaySchedule.value : selectedDaySchedule.value.slice(0, SCHEDULE_COLLAPSED_LIMIT)
)
watch(selectedDayOffset, () => {
  scheduleExpanded.value = false
})

function isPastAiring(airingAt) {
  return airingAt <= nowSec.value
}
const nowMarkerIndex = computed(() => {
  if (selectedDayOffset.value !== todayOffset) return -1
  const list = visibleDaySchedule.value
  const idx = list.findIndex((item) => item.airingAt > nowSec.value)
  return idx === -1 ? list.length : idx
})

const nowSec = ref(Math.floor(Date.now() / 1000))
const nowLabel = ref('')
function updateNowLabel() {
  const now = new Date()
  nowSec.value = Math.floor(now.getTime() / 1000)
  nowLabel.value = now.toLocaleString([], {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}
let clockTimer = null
onMounted(() => {
  updateNowLabel()
  clockTimer = setInterval(updateNowLabel, 1000)
})
onBeforeUnmount(() => {
  if (clockTimer) clearInterval(clockTimer)
})
</script>
