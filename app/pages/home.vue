<template>
  <div style="padding-top:65px" class="-mt-16 text-[var(--foreground)]">
    <div v-if="error" class="px-4 py-16 text-center text-sm text-[var(--muted-foreground)] sm:px-6">
      Couldn't load the home feed. Please try again shortly.
    </div>

    <template v-else>
      <!-- ================= Cinematic Hero (HinataTV + Animetsu Inspired) ================= -->
      <section class="mx-auto max-w-[1640px] px-3 pt-4 pb-6 sm:px-6">
        <div
          v-if="pending"
          class="h-[64vh] w-full animate-pulse rounded-[26px] bg-[var(--apple-fill)] sm:h-[60vh] lg:h-[68vh]"
        />
        <div
          v-else
          aria-label="Hero carousel"
          class="relative h-[64vh] w-full overflow-hidden rounded-[26px] shadow-[var(--apple-shadow-popover)] ring-1 ring-black/10 dark:ring-white/10 select-none sm:h-[60vh] lg:h-[68vh] cursor-grab touch-pan-y bg-[#070709]"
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
            <template v-if="shouldRenderHeroSlide(index)">
              <div
                aria-hidden="true"
                class="absolute inset-0 hidden bg-cover bg-center sm:block"
                :style="{
                  backgroundImage: `url(${anime.bannerImage || anime.coverImage?.extraLarge})`,
                  opacity: index === heroActive ? 1 : 0,
                  transition: 'opacity 520ms ease-in-out',
                }"
              >
                <div class="absolute inset-0 bg-gradient-to-t from-[#070709] via-black/40 to-black/10" />
                <div class="absolute inset-0 bg-gradient-to-r from-[#070709]/92 via-black/45 to-transparent" />
              </div>
              <div
                aria-hidden="true"
                class="absolute inset-0 bg-cover bg-top sm:hidden"
                :style="{
                  backgroundImage: `url(${anime.coverImage?.extraLarge})`,
                  opacity: index === heroActive ? 1 : 0,
                  transition: 'opacity 520ms ease-in-out',
                }"
              >
                <div class="absolute inset-0 bg-gradient-to-t from-[#070709] via-black/55 to-black/20" />
              </div>
            </template>
          </template>

          <div class="absolute right-0 bottom-0 left-0 p-6 sm:p-10 lg:p-14">
            <div
              v-for="(anime, index) in heroSlides"
              :key="anime.id"
              :aria-hidden="index !== heroActive"
              class="absolute right-6 bottom-8 left-6 max-w-2xl text-center sm:right-10 sm:bottom-12 sm:left-10 sm:text-left lg:right-14 lg:bottom-14 lg:left-14"
              :style="{
                opacity: index === heroActive ? 1 : 0,
                transform: index === heroActive ? 'translateY(0px)' : 'translateY(14px)',
                transition: 'opacity 420ms ease-out 80ms, transform 420ms ease-out 80ms',
                pointerEvents: index === heroActive ? 'auto' : 'none',
              }"
            >
              <div class="mb-3 flex flex-wrap items-center justify-center gap-2 text-xs font-semibold text-white/90 sm:justify-start">
                <span class="rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-white uppercase">
                  Trending #{{ index + 1 }}
                </span>
                <span
                  v-if="formatScore(anime.meanScore)"
                  class="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/70 px-2.5 py-0.5 text-xs font-bold text-amber-300 tabular-nums"
                >
                  ★ {{ formatScore(anime.meanScore) }}
                </span>
                <span
                  v-if="anime.genres?.length"
                  class="text-white/80"
                >
                  {{ anime.genres.slice(0, 3).join(' • ') }}
                </span>
              </div>

              <h1
                v-if="!anime.logo || failedLogos.has(anime.id)"
                class="mb-3 line-clamp-2 text-3xl leading-[1.08] font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl drop-shadow-lg"
              >
                {{ getAnimeTitle(anime.title) }}
              </h1>
              <img
                v-else
                :src="anime.logo"
                :alt="getAnimeTitle(anime.title)"
                class="clearart-shadow mx-auto mb-3.5 h-24 w-auto max-w-full object-contain sm:mx-0 sm:h-28 lg:h-32"
                @error="onLogoError(anime.id)"
              >

              <p v-if="getAnimeDescription(anime.description)" class="mx-auto mb-5 line-clamp-2 sm:line-clamp-3 max-w-xl text-sm leading-relaxed text-white/80 sm:mx-0 sm:text-[15px]">
                {{ getAnimeDescription(anime.description) }}
              </p>

              <div class="mt-4 flex items-center justify-center gap-3 sm:justify-start">
                <NuxtLink
                  :to="getHeroWatchLink(anime.id)"
                  class="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-2.5 text-sm font-bold text-black shadow-lg transition-all hover:bg-zinc-100 hover:-translate-y-0.5 active:scale-95 sm:px-7 sm:py-3"
                >
                  <svg aria-hidden="true" class="size-4 fill-current" viewBox="0 0 24 24">
                    <path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" />
                  </svg>
                  <span>Watch Now</span>
                </NuxtLink>

                <NuxtLink
                  :to="`/anime/${anime.id}`"
                  class="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-black/55 px-6 py-2.5 text-sm font-semibold text-white transition-all hover:border-white/50 hover:bg-black/75 active:scale-95 sm:px-6 sm:py-3"
                >
                  <svg aria-hidden="true" class="size-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 16v-4" />
                    <path d="M12 8h.01" />
                  </svg>
                  <span>Details</span>
                </NuxtLink>
              </div>
            </div>
          </div>

          <!-- Top-right navigation pills -->
          <div class="absolute top-5 right-5 z-40 flex gap-2">
            <button
              aria-label="Previous slide"
              class="flex size-9 items-center justify-center rounded-full border border-white/20 bg-black/65 text-white transition-all hover:border-white/45 hover:bg-black/85 active:scale-95"
              @click="heroPrev"
            >
              <svg aria-hidden="true" class="size-4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
            <button
              aria-label="Next slide"
              class="flex size-9 items-center justify-center rounded-full border border-white/20 bg-black/65 text-white transition-all hover:border-white/45 hover:bg-black/85 active:scale-95"
              @click="heroNext"
            >
              <svg aria-hidden="true" class="size-4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>

          <!-- Slim progress-bar indicators (HinataTV style) -->
          <div class="absolute right-6 bottom-6 hidden items-center gap-1.5 sm:right-10 sm:bottom-10 sm:flex">
            <button
              v-for="(anime, index) in heroSlides"
              :key="anime.id"
              :aria-label="`Go to ${getAnimeTitle(anime.title)}`"
              class="h-1 rounded-full transition-all duration-300"
              :class="index === heroActive ? 'w-9 bg-white' : 'w-4 bg-white/30 hover:bg-white/55'"
              @click="heroActive = index"
            />
          </div>
        </div>
      </section>

      <!-- ================= Home Quick Search Bar ================= -->
      <HomeSearchBar />

      <!-- ================= Main content + sidebar ================= -->
      <div class="mx-auto grid max-w-[1640px] grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-12">
        <div class="space-y-11 lg:col-span-8 xl:col-span-9">
          <!-- Continue Watching Carousel Section -->
          <section v-if="continueWatchingList.length > 0">
            <div class="mb-4 flex items-center justify-between">
              <h2 class="text-xl font-bold tracking-tight text-[var(--foreground)] sm:text-2xl">
                <span class="kuroto-heading-light">Continue</span> Watching
              </h2>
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
                          <div class="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

                          <div class="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity duration-200 group-hover/cw:opacity-100">
                            <span class="flex size-11 items-center justify-center rounded-full bg-white text-black shadow-lg">
                              <svg class="h-5 w-5 translate-x-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"></path></svg>
                            </span>
                          </div>

                          <div class="absolute top-2 left-2 rounded-full bg-black/80 px-2.5 py-0.5 text-[10px] font-bold text-white uppercase tabular-nums">
                            {{ anime.type === 'manga' ? 'CH' : 'EP' }} {{ anime.ch || anime.currentEpisode || (anime.progress + 1) }}
                          </div>

                          <button
                            type="button"
                            @click.prevent="removeContinueWatching(anime)"
                            class="absolute top-2 right-2 flex size-7 items-center justify-center rounded-full bg-black/80 text-white transition-all duration-200 hover:bg-primary md:opacity-0 md:group-hover/cw:opacity-100"
                            aria-label="Remove from continue watching"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                              <path d="M18 6 6 18"></path><path d="m6 6 12 12"></path>
                            </svg>
                          </button>

                          <div class="absolute right-0 bottom-0 left-0 h-1 bg-white/25">
                            <div class="h-full bg-primary transition-[width] duration-500" :style="{ width: `${anime.progressPercentage}%` }"></div>
                          </div>

                          <div class="absolute right-2 bottom-2.5 rounded-full bg-black/80 px-2 py-0.5 text-[10px] font-semibold text-white tabular-nums">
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
              <h2 class="text-xl font-bold tracking-tight text-[var(--foreground)] sm:text-2xl">
                <span class="kuroto-heading-light">{{ section.prefix }}</span> {{ section.label }}
              </h2>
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
              <!-- Wider 5-across cinematic poster grid (HinataTV proportions) -->
              <div class="grid select-none grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-5">
                <div v-for="anime in pagedItems(section)" :key="anime.id" class="mb-3">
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

        <!-- ---- Right: Banner-Strip Top 10 & Airing Schedule (HinataTV style) ---- -->
        <div class="hidden space-y-6 md:col-span-4 md:block xl:col-span-3">
          <!-- Top 10 Banner Strips -->
          <div class="apple-sheet rounded-[22px] p-4 min-h-[480px]">
            <div class="mb-4 flex items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
              <h2 class="text-base font-bold tracking-tight text-[var(--foreground)]">
                <span class="kuroto-heading-light">Top</span> Trending
              </h2>
              <div class="apple-segmented">
                <button
                  v-for="range in trendingRanges"
                  :key="range.key"
                  class="apple-segment !px-2.5 !py-1 !text-[10.5px]"
                  :class="{ 'is-active': trendingRange === range.key }"
                  @click="trendingRange = range.key"
                >
                  {{ range.label }}
                </button>
              </div>
            </div>

            <div class="space-y-2">
              <div v-for="(anime, index) in trendingList.slice(0, 10)" :key="anime.id">
                <button
                  class="group relative flex h-[62px] w-full items-center gap-3 overflow-hidden rounded-xl border border-white/10 bg-[#121218] px-3 text-left transition-transform duration-200 hover:-translate-y-0.5"
                  @click="navigateTo(`/anime/${anime.id}`)"
                >
                  <!-- Dimmed wide banner background -->
                  <div
                    v-if="anime.bannerImage || anime.coverImage?.large"
                    aria-hidden="true"
                    class="absolute inset-0 bg-cover bg-center opacity-35 transition-transform duration-500 group-hover:scale-105 group-hover:opacity-50"
                    :style="{ backgroundImage: `url(${anime.bannerImage || anime.coverImage?.large})` }"
                  />
                  <div
                    aria-hidden="true"
                    class="absolute inset-0 bg-gradient-to-r from-[#09090d]/95 via-[#09090d]/72 to-[#09090d]/40"
                  />

                  <span
                    class="relative z-10 w-7 shrink-0 text-center font-mono text-lg font-extrabold tabular-nums leading-none"
                    :class="index < 3 ? 'text-primary drop-shadow-[0_0_8px_rgba(239,68,68,0.45)]' : 'text-white/50 group-hover:text-white'"
                  >
                    {{ String(index + 1).padStart(2, '0') }}
                  </span>

                  <div class="relative z-10 flex min-w-0 flex-1 flex-col gap-0.5">
                    <h3 class="line-clamp-1 text-[13px] font-bold text-white transition-colors group-hover:text-primary">
                      {{ getAnimeTitle(anime.title) }}
                    </h3>
                    <div class="flex items-center gap-2 text-[11px] text-white/70">
                      <span
                        v-if="formatScore(anime.meanScore)"
                        class="font-bold text-amber-400 tabular-nums"
                      >
                        ★ {{ formatScore(anime.meanScore) }}
                      </span>
                      <span v-if="anime.genres?.[0]" class="truncate">
                        {{ anime.genres[0] }}
                      </span>
                    </div>
                  </div>
                </button>
              </div>

              <p v-if="!trendingList.length" class="py-6 text-center text-xs text-[var(--muted-foreground)]">
                Nothing trending yet.
              </p>
            </div>
          </div>

          <!-- Airing Schedule Card -->
          <div class="apple-sheet rounded-[22px] p-4">
            <div class="mb-4 flex items-center justify-between border-b border-[var(--border)] pb-3.5">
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

              <div class="flex items-center gap-2">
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
                    class="flex h-8 w-12 items-center justify-center rounded-xl text-xs font-bold transition-all duration-200 tabular-nums"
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
                    class="group flex h-[38px] items-center justify-between rounded-xl px-2 transition-all duration-200 hover:bg-[var(--apple-fill)]"
                  >
                    <div class="flex h-full min-w-0 flex-1 items-center">
                      <span
                        class="w-11 shrink-0 text-right font-mono text-[11px] font-medium transition-colors tabular-nums"
                        :class="isPastAiring(item.airingAt) ? 'text-[var(--muted-foreground)] opacity-60' : 'text-[var(--muted-foreground)] group-hover:text-primary'"
                      >
                        {{ formatAirTime(item.airingAt) }}
                      </span>
                      <div class="relative flex h-full w-5 shrink-0 items-center justify-center">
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
                        class="truncate text-[12.5px] font-medium transition-colors"
                        :class="isPastAiring(item.airingAt) ? 'text-[var(--muted-foreground)]' : 'text-[var(--foreground)] group-hover:text-primary'"
                      >
                        {{ getAnimeTitle(item.title) }}
                      </span>
                    </div>

                    <div
                      class="ml-2 flex shrink-0 items-center gap-1.5"
                      :class="isPastAiring(item.airingAt) && 'opacity-55 group-hover:opacity-100'"
                    >
                      <span class="font-mono text-[10.5px] font-semibold text-[var(--muted-foreground)] group-hover:text-primary tabular-nums">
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
              <span class="font-mono text-[10.5px] text-[var(--muted-foreground)] tabular-nums">{{ nowLabel }}</span>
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

function shouldRenderHeroSlide(index) {
  const len = heroSlides.value.length
  if (len <= 3) return true
  return (
    index === heroActive.value ||
    index === (heroActive.value + 1) % len ||
    index === (heroActive.value - 1 + len) % len
  )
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
  { key: 'latestUpdates', prefix: 'Latest', label: 'Episodes', items: data.value?.latestUpdates ?? [] },
  { key: 'topRated', prefix: 'Top', label: 'Rated', items: data.value?.topRated ?? [] },
  { key: 'upcoming', prefix: 'Coming', label: 'Soon', items: data.value?.upcoming ?? [] }
])
const PAGE_SIZE = 10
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
  })
}
let clockTimer = null
onMounted(() => {
  updateNowLabel()
  clockTimer = setInterval(updateNowLabel, 30000)
})
onBeforeUnmount(() => {
  if (clockTimer) clearInterval(clockTimer)
})
</script>
