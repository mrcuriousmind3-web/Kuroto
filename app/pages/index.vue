<template>
  <div class="min-h-[100dvh] bg-[var(--background)] text-[var(--foreground)] transition-colors duration-300">
    <div class="flex min-h-[100dvh] flex-col">
      <main class="relative z-[100] mx-auto mt-[6vh] flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-6 pt-24 pb-16">
        <!-- Soft Apple Maps style ambient poster blur -->
        <div
          class="animate-fade-in pointer-events-none absolute inset-0 z-[-1] opacity-35 dark:opacity-50 select-none"
          style="mask-image: radial-gradient(ellipse at center, black 0%, transparent 74%); -webkit-mask-image: radial-gradient(ellipse at center, black 0%, transparent 74%);"
        >
          <img
            src="/collage.svg"
            alt="Search background"
            class="h-full w-full scale-110 object-cover blur-[16px] opacity-65 dark:opacity-85"
          >
          <div class="absolute inset-0 bg-[var(--background)]/45"></div>
        </div>

        <img
          src="/logo.svg"
          alt="Kuroto Logo"
          class="kuroto-logo-dark animate-fade-in mb-7 h-16 w-auto md:h-20 lg:h-24 drop-shadow-[0_10px_28px_rgba(220,38,38,0.22)]"
        >
        <img
          src="/logo-light.svg"
          alt="Kuroto Logo"
          class="kuroto-logo-light animate-fade-in mb-7 h-16 w-auto md:h-20 lg:h-24 drop-shadow-[0_10px_28px_rgba(220,38,38,0.18)]"
        >

        <h1 class="animate-slide-up mb-3 text-center text-3xl font-bold tracking-tight text-[var(--foreground)] md:text-5xl" style="animation-delay: 0.08s;">
          Watch Free Anime Online
        </h1>
        <p class="animate-slide-up mb-8 max-w-xl text-center text-sm text-[var(--muted-foreground)] sm:text-base" style="animation-delay: 0.12s;">
          Clean streaming, zero pop-ups, built-in sources, and synced anime &amp; manga tracking.
        </p>

        <!-- Apple Maps / Spotlight Search Bar -->
        <div
          v-click-outside="closeSearchPanel"
          class="animate-slide-up relative z-50 mb-6 w-full max-w-2xl"
          style="animation-delay: 0.15s;"
        >
          <form @submit.prevent="handleViewAllRedirect" class="relative w-full">
            <div class="apple-popover relative flex items-center overflow-hidden rounded-2xl p-1.5 transition-all focus-within:ring-2 focus-within:ring-primary/30">
              <div class="pl-3.5 text-[var(--muted-foreground)]">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="m21 21-4.34-4.34"></path><circle cx="11" cy="11" r="8"></circle>
                </svg>
              </div>

              <input
                v-model="searchQuery"
                type="text"
                id="landing-search-input"
                ref="searchInput"
                placeholder="Search anime, movies, or OVAs..."
                class="w-full border-none bg-transparent py-3 pr-32 pl-3 text-[15px] font-medium text-[var(--foreground)] shadow-none placeholder:text-[var(--muted-foreground)] focus:ring-0 focus:outline-none"
                autocomplete="off"
                @focus="isFocused = true"
              >

              <button
                v-if="searchQuery.length > 0"
                type="button"
                @click="clearSearchQuery"
                class="mr-2 flex size-7 shrink-0 items-center justify-center rounded-full text-[var(--muted-foreground)] transition-colors hover:bg-[var(--apple-fill)] hover:text-[var(--foreground)]"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M18 6 6 18"></path><path d="m6 6 12 12"></path>
                </svg>
              </button>

              <button type="submit" class="apple-btn-primary shrink-0 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold">
                Filter
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z"></path>
                </svg>
              </button>
            </div>

            <Transition name="search-panel">
              <div
                v-if="isFocused && searchQuery.trim() && (isLoading || results.length > 0 || !isLoading)"
                class="apple-popover absolute top-full right-0 left-0 mt-2 overflow-hidden rounded-2xl text-left"
                style="z-index: 50;"
              >
                <div v-if="isLoading" class="flex items-center justify-center py-8">
                  <div class="h-6 w-6 animate-spin rounded-full border-2 border-[var(--border)] border-t-primary"></div>
                </div>

                <ul v-else class="flex max-h-[320px] flex-col overflow-y-auto divide-y divide-[var(--border)]">
                  <template v-if="displayedResults.length > 0">
                    <li
                      v-for="item in displayedResults"
                      :key="item.id"
                      @click="router.push(`/anime/${item.id}`)"
                      class="flex cursor-pointer items-center gap-3 px-4 py-3 transition-colors hover:bg-[var(--apple-fill)]"
                    >
                      <img class="h-14 w-10 shrink-0 rounded-lg bg-[var(--apple-fill)] object-cover shadow-sm" loading="lazy" :src="item.coverImage" :alt="item.title">
                      <div class="min-w-0 flex-1">
                        <p class="truncate text-sm font-semibold text-[var(--foreground)]">{{ item.title }}</p>
                        <p class="truncate text-xs text-[var(--muted-foreground)]">{{ item.type }} · {{ item.status }} · {{ item.year }}</p>
                      </div>
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="shrink-0 text-[var(--muted-foreground)]">
                        <path d="m9 18 6-6-6-6"></path>
                      </svg>
                    </li>
                    <li>
                      <button
                        @click.prevent="handleViewAllRedirect"
                        type="button"
                        class="flex w-full items-center justify-center gap-2 px-4 py-3 text-xs font-semibold text-primary transition-colors hover:bg-primary/10"
                      >
                        View All Results ({{ totalResults }})
                        <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                          <path d="m9 18 6-6-6-6"></path>
                        </svg>
                      </button>
                    </li>
                  </template>
                  <li v-else class="px-4 py-6 text-center">
                    <p class="text-sm font-medium text-[var(--foreground)]">No anime found</p>
                    <p class="mt-1 text-xs text-[var(--muted-foreground)]">Try different keywords</p>
                  </li>
                </ul>
              </div>
            </Transition>
          </form>
        </div>

        <!-- Trending chips -->
        <div class="animate-slide-up mb-8 flex max-w-xl flex-wrap items-center justify-center gap-1.5 text-xs text-[var(--muted-foreground)]" style="animation-delay: 0.2s;">
          <span class="mr-1 font-medium">Trending:</span>
          <NuxtLink to="/search?q=One Piece" class="apple-chip hover:border-primary/40 hover:text-primary transition-colors">One Piece</NuxtLink>
          <NuxtLink to="/search?q=Solo Leveling" class="apple-chip hover:border-primary/40 hover:text-primary transition-colors">Solo Leveling</NuxtLink>
          <NuxtLink to="/search?q=Jujutsu Kaisen" class="apple-chip hover:border-primary/40 hover:text-primary transition-colors">Jujutsu Kaisen</NuxtLink>
          <NuxtLink to="/search?q=Oshi No Ko" class="apple-chip hover:border-primary/40 hover:text-primary transition-colors">Oshi No Ko</NuxtLink>
          <NuxtLink to="/search?q=Mashle" class="apple-chip hover:border-primary/40 hover:text-primary transition-colors">Mashle</NuxtLink>
        </div>

        <!-- Apple CTAs -->
        <div class="animate-slide-up flex w-full flex-row items-center justify-center gap-3 px-2 sm:gap-4" style="animation-delay: 0.25s;">
          <NuxtLink to="/home" class="apple-btn-primary max-w-[175px] flex-1 rounded-full px-5 py-3 text-sm sm:max-w-none sm:flex-none sm:px-8 sm:py-3.5 sm:text-base">
            <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="shrink-0">
              <path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"></path>
            </svg>
            Watch now
          </NuxtLink>
          <NuxtLink to="/schedule" class="apple-btn-secondary max-w-[175px] flex-1 rounded-full px-5 py-3 text-sm sm:max-w-none sm:flex-none sm:px-8 sm:py-3.5 sm:text-base">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="shrink-0 text-primary">
              <path d="M8 2v4"></path><path d="M16 2v4"></path><rect width="18" height="18" x="3" y="4" rx="2"></rect><path d="M3 10h18"></path>
            </svg>
            <span class="hidden sm:inline">View Schedule</span>
            <span class="sm:hidden">Schedule</span>
          </NuxtLink>
        </div>
      </main>

      <!-- About Section -->
      <section class="animate-slide-up relative z-10 mx-auto w-full max-w-5xl px-6 py-16 lg:py-24" style="animation-delay: 0.3s;">
        <div class="grid items-center gap-16 md:grid-cols-[1fr_1fr] lg:gap-24">
          <div>
            <h2 class="mb-3 text-xs font-bold tracking-[0.18em] text-primary uppercase">
              About Kuroto
            </h2>
            <p class="mb-6 text-2xl leading-tight font-semibold tracking-tight text-[var(--foreground)] lg:text-3xl">
              A quiet, high-performance portal that
              <span class="text-primary">respects the medium</span>
              and the viewer.
            </p>
            <p class="mb-4 text-sm leading-relaxed text-[var(--muted-foreground)]">
              Anime is more than entertainment — it's a gateway to worlds full of emotion, creativity, and storytelling. From intense battles to unforgettable moments, anime connects millions of fans worldwide.
            </p>
            <p class="text-sm leading-relaxed text-[var(--muted-foreground)]">
              Kuroto was built because the Internet has become too loud. Anime sites have become a minefield of ads, pop-ups, and clutter. Built-in free open-source APIs work straight out of the box with zero configuration.
            </p>
          </div>

          <div class="relative mx-auto h-[360px] w-full max-w-[300px] md:ml-auto md:h-[420px]">
            <div class="apple-sheet absolute top-0 right-0 aspect-[3/4] w-[55%] overflow-hidden rounded-2xl p-1" style="transform: rotate(4deg);">
              <img src="https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx21-ELSYx3yMPcKM.jpg" alt="" class="h-full w-full rounded-xl object-cover" loading="lazy">
            </div>
            <div class="apple-sheet absolute bottom-0 left-0 aspect-[3/4] w-[55%] overflow-hidden rounded-2xl p-1" style="transform: rotate(-5deg);">
              <img src="https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx178789-hNXjKFzUq7mk.jpg" alt="" class="h-full w-full rounded-xl object-cover" loading="lazy">
            </div>
            <div class="apple-popover absolute top-1/2 left-1/2 z-10 aspect-[3/4] w-[52%] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl border-2 border-primary/50 p-1">
              <img src="https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx182205-q2AeO1owuQbO.jpg" alt="" class="h-full w-full rounded-xl object-cover" loading="lazy">
            </div>
          </div>
        </div>
      </section>

      <!-- Features Section -->
      <section class="animate-slide-up relative z-10 mx-auto w-full max-w-5xl px-6 py-16 lg:py-24" style="animation-delay: 0.4s;">
        <div class="grid items-center gap-16 md:grid-cols-[1fr_1fr] lg:gap-24">
          <div class="relative order-2 mx-auto flex h-[380px] w-full items-center justify-center md:order-1 md:h-[460px]">
            <div class="absolute inset-0 rounded-full bg-primary/15 opacity-60 blur-[80px]"></div>
            <div class="apple-sheet absolute z-20 h-[300px] w-[180px] overflow-hidden rounded-[2rem] p-1.5 transition-transform duration-500 hover:scale-105 md:h-[360px] md:w-[220px]">
              <img src="https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx269-d2GmRkJbMopq.png" alt="" class="h-full w-full rounded-[1.6rem] object-cover" loading="lazy">
            </div>
            <div class="apple-sheet absolute top-[5%] left-4 z-10 h-[170px] w-[130px] overflow-hidden rounded-2xl p-1 opacity-90 transition-transform duration-500 hover:scale-105 hover:opacity-100 md:-left-4" style="transform: rotate(-12deg);">
              <img src="https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx97940-fyh8o7gNbha0.png" alt="" class="h-full w-full rounded-xl object-cover" loading="lazy">
            </div>
            <div class="apple-sheet absolute right-4 bottom-[5%] z-30 h-[110px] w-[150px] overflow-hidden rounded-2xl p-1 opacity-95 transition-transform duration-500 hover:scale-105 hover:opacity-100 md:-right-4" style="transform: rotate(8deg);">
              <img src="https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx195600-moI0UFArtOme.jpg" alt="" class="h-full w-full rounded-xl object-cover" loading="lazy">
            </div>
            <div class="apple-popover absolute top-[20%] -right-4 z-40 flex items-center gap-3 rounded-2xl p-3.5 md:-right-10">
              <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"></path>
                </svg>
              </div>
              <div>
                <div class="text-[11px] font-medium text-[var(--muted-foreground)]">Top Rated</div>
                <div class="text-sm font-bold text-[var(--foreground)]">1080p Quality</div>
              </div>
            </div>
          </div>

          <div class="order-1 md:order-2">
            <h2 class="mb-3 text-xs font-bold tracking-[0.18em] text-primary uppercase">
              Why Kuroto?
            </h2>
            <p class="mb-8 text-2xl leading-tight font-semibold tracking-tight text-[var(--foreground)] lg:text-3xl">
              Engineered for
              <span class="text-primary">performance</span>
              and pure enjoyment.
            </p>
            <div class="grid gap-3.5">
              <div class="apple-inset group flex items-start gap-4 rounded-2xl p-4 transition-all hover:bg-[var(--apple-surface)]">
                <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary transition-transform group-hover:scale-105">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"></path>
                  </svg>
                </div>
                <div>
                  <h3 class="mb-0.5 font-semibold text-[var(--foreground)]">Zero-Config Built-In APIs</h3>
                  <p class="text-sm leading-relaxed text-[var(--muted-foreground)]">Integrated HLS streaming, CORS proxy, and manga feeds work immediately with zero external setup.</p>
                </div>
              </div>

              <div class="apple-inset group flex items-start gap-4 rounded-2xl p-4 transition-all hover:bg-[var(--apple-surface)]">
                <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary transition-transform group-hover:scale-105">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"></path>
                  </svg>
                </div>
                <div>
                  <h3 class="mb-0.5 font-semibold text-[var(--foreground)]">Local-First Library</h3>
                  <p class="text-sm leading-relaxed text-[var(--muted-foreground)]">Track watchlists, history, and bookmarks in your browser — with optional AniList sync anytime.</p>
                </div>
              </div>

              <div class="apple-inset group flex items-start gap-4 rounded-2xl p-4 transition-all hover:bg-[var(--apple-surface)]">
                <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary transition-transform group-hover:scale-105">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <line x1="4" x2="20" y1="9" y2="9"></line><line x1="4" x2="20" y1="15" y2="15"></line>
                    <line x1="10" x2="8" y1="3" y2="21"></line><line x1="16" x2="14" y1="3" y2="21"></line>
                  </svg>
                </div>
                <div>
                  <h3 class="mb-0.5 font-semibold text-[var(--foreground)]">Deep Index</h3>
                  <p class="text-sm leading-relaxed text-[var(--muted-foreground)]">Complete anime &amp; manga catalog from 1970 onwards with rich metadata and schedules.</p>
                </div>
              </div>

              <div class="apple-inset group flex items-start gap-4 rounded-2xl p-4 transition-all hover:bg-[var(--apple-surface)]">
                <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary transition-transform group-hover:scale-105">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="m17 2-5 5-5-5"></path><rect width="20" height="15" x="2" y="7" rx="2"></rect>
                  </svg>
                </div>
                <div>
                  <h3 class="mb-0.5 font-semibold text-[var(--foreground)]">HD Quality</h3>
                  <p class="text-sm leading-relaxed text-[var(--muted-foreground)]">Stream in pristine 1080p with auto-skip intro/outro chapters and multi-mirror failover.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Catalog Showcase -->
      <section class="animate-slide-up relative z-10 mx-auto w-full max-w-5xl px-6 py-16 lg:py-24" style="animation-delay: 0.5s;">
        <div class="grid items-center gap-16 md:grid-cols-[1fr_1fr] lg:gap-24">
          <div>
            <h2 class="mb-3 text-xs font-bold tracking-[0.18em] text-primary uppercase">
              Infinite Library
            </h2>
            <p class="mb-6 text-2xl leading-tight font-semibold tracking-tight text-[var(--foreground)] lg:text-3xl">
              Every genre, every era.
              <span class="text-primary">All in one place.</span>
            </p>
            <p class="mb-8 text-sm leading-relaxed text-[var(--muted-foreground)]">
              Whether you're looking for the latest seasonal hits airing right now in Japan, or a nostalgic classic from the 90s, our deep index has you covered with instant subbed &amp; dubbed availability and full manga reading.
            </p>
            <NuxtLink to="/search" class="apple-btn-secondary group inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-[var(--foreground)] hover:text-primary">
              Explore the Catalog
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="transition-transform group-hover:translate-x-1">
                <path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path>
              </svg>
            </NuxtLink>
          </div>

          <div class="apple-sheet relative mx-auto h-[360px] w-full overflow-hidden rounded-[28px] md:h-[420px]">
            <div class="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-[var(--background)] via-transparent to-[var(--background)]"></div>
            <div class="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-[var(--background)] via-transparent to-transparent opacity-60"></div>
            <div class="pointer-events-none absolute top-1/2 left-1/2 flex w-[160%] -translate-x-1/2 -translate-y-1/2 rotate-[-12deg] justify-center gap-3 md:gap-4">
              <div class="flex -translate-y-12 flex-col gap-3 md:gap-4">
                <img src="https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx21-ELSYx3yMPcKM.jpg" alt="" class="h-[140px] w-[100px] rounded-xl object-cover opacity-50 grayscale md:h-[180px] md:w-[130px]">
                <img src="https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx178789-hNXjKFzUq7mk.jpg" alt="" class="h-[140px] w-[100px] rounded-xl object-cover opacity-80 shadow-md md:h-[180px] md:w-[130px]">
                <img src="https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx182205-q2AeO1owuQbO.jpg" alt="" class="h-[140px] w-[100px] rounded-xl object-cover opacity-50 grayscale md:h-[180px] md:w-[130px]">
              </div>
              <div class="flex translate-y-8 flex-col gap-3 md:gap-4">
                <img src="https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx269-d2GmRkJbMopq.png" alt="" class="h-[170px] w-[120px] rounded-xl object-cover shadow-xl md:h-[220px] md:w-[160px]">
                <img src="https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx97940-fyh8o7gNbha0.png" alt="" class="z-20 h-[170px] w-[120px] rounded-xl border-2 border-primary/50 object-cover shadow-[0_12px_32px_rgba(var(--primary-rgb),0.28)] md:h-[220px] md:w-[160px]">
                <img src="https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx195600-moI0UFArtOme.jpg" alt="" class="h-[170px] w-[120px] rounded-xl object-cover shadow-xl md:h-[220px] md:w-[160px]">
              </div>
              <div class="flex -translate-y-4 flex-col gap-3 md:gap-4">
                <img src="https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx182300-IYkq5KrkQq1V.jpg" alt="" class="h-[140px] w-[100px] rounded-xl object-cover opacity-70 shadow-md md:h-[180px] md:w-[130px]">
                <img src="https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx196187-cXhET893v3Ag.png" alt="" class="h-[140px] w-[100px] rounded-xl object-cover opacity-90 shadow-md md:h-[180px] md:w-[130px]">
                <img src="https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx166873-xO0BRPkmwFll.png" alt="" class="h-[140px] w-[100px] rounded-xl object-cover opacity-50 grayscale md:h-[180px] md:w-[130px]">
              </div>
              <div class="flex translate-y-12 flex-col gap-3 md:gap-4">
                <img src="https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx1735-kGfVm0YqCPcu.png" alt="" class="h-[140px] w-[100px] rounded-xl object-cover opacity-40 grayscale md:h-[180px] md:w-[130px]">
                <img src="https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx187538-fXVXKYUA3VV6.jpg" alt="" class="h-[140px] w-[100px] rounded-xl object-cover opacity-65 md:h-[180px] md:w-[130px]">
                <img src="https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx20-dE6UHbFFg1A5.jpg" alt="" class="h-[140px] w-[100px] rounded-xl object-cover opacity-40 grayscale md:h-[180px] md:w-[130px]">
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'

definePageMeta({ layout: 'lander' })
useHead({ title: 'Kuroto — Watch Free Anime & Read Manga Online' })

const router = useRouter()
const searchQuery = ref('')
const results = ref([])
const totalResults = ref(0)
const isLoading = ref(false)
const debounceTimeout = ref(null)
const searchInput = ref(null)
const isMac = ref(false)
const isFocused = ref(false)

onMounted(() => {
  isMac.value = typeof navigator !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.platform)
  window.addEventListener('keydown', handleGlobalKeyDown)
})

const displayedResults = computed(() => results.value.slice(0, 3))

const fetchSearchResults = async (query) => {
  if (!query.trim()) {
    results.value = []
    totalResults.value = 0
    return
  }
  isLoading.value = true
  try {
    const response = await fetch(`/api/search?q=${encodeURIComponent(query)}&type=anime`)
    const data = await response.json()
    if (data && data.success) {
      results.value = (data.media || []).map(item => ({
        id: item.id,
        title: item.title?.english || item.title?.romaji || 'Unknown Title',
        type: item.format || 'TV',
        status: item.status || 'UNKNOWN',
        year: item.seasonYear || '',
        coverImage: item.coverImage?.large || ''
      }))
      totalResults.value = data.pageInfo?.total || results.value.length
    } else {
      results.value = []
      totalResults.value = 0
    }
  } catch (error) {
    console.error('Search execution failure:', error)
    results.value = []
    totalResults.value = 0
  } finally {
    isLoading.value = false
  }
}

const handleGlobalKeyDown = (e) => {
  const isMatch = isMac.value ? e.metaKey : e.ctrlKey
  if (isMatch && e.key.toLowerCase() === 's') {
    e.preventDefault()
    if (searchInput.value) {
      searchInput.value.focus()
      isFocused.value = true
    }
  }
}

const handleViewAllRedirect = () => {
  if (!searchQuery.value.trim()) return
  router.push({ path: '/search', query: { q: searchQuery.value } })
}

const closeSearchPanel = () => { isFocused.value = false }
const clearSearchQuery = () => {
  searchQuery.value = ''
  results.value = []
  totalResults.value = 0
  searchInput.value?.focus()
}

watch(searchQuery, (newQuery) => {
  clearTimeout(debounceTimeout.value)
  debounceTimeout.value = setTimeout(() => { fetchSearchResults(newQuery) }, 250)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleGlobalKeyDown)
  clearTimeout(debounceTimeout.value)
})

const vClickOutside = {
  mounted(el, binding) {
    el.clickOutsideEvent = (event) => {
      if (!(el === event.target || el.contains(event.target))) binding.value(event)
    }
    document.addEventListener('click', el.clickOutsideEvent)
  },
  unmounted(el) {
    document.removeEventListener('click', el.clickOutsideEvent)
  }
}
</script>

<style scoped>
.search-panel-enter-active,
.search-panel-leave-active {
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}
.search-panel-enter-from,
.search-panel-leave-to {
  opacity: 0;
  transform: translateY(-8px) scale(0.995);
}
</style>
