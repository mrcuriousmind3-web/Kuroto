<template>
  <main class="flex-1 pt-24 pb-20 px-4 sm:px-6 text-[var(--foreground)]">
    <div class="mx-auto max-w-4xl space-y-6">
      <!-- Breadcrumb -->
      <nav class="flex items-center gap-2 text-xs font-medium text-[var(--muted-foreground)]">
        <NuxtLink to="/home" class="hover:text-[var(--foreground)] transition-colors">Home</NuxtLink>
        <span>/</span>
        <span class="text-[var(--foreground)] font-semibold">Privacy Policy</span>
      </nav>

      <!-- Apple Document Sheet -->
      <article class="apple-sheet rounded-[28px] p-6 sm:p-10 space-y-8">
        <header class="space-y-3 border-b border-[var(--border)] pb-6">
          <div class="inline-flex items-center gap-2 rounded-full bg-[rgba(var(--primary-rgb),0.12)] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--primary)]">
            Last updated: July 31, 2026
          </div>
          <h1 class="text-2xl sm:text-4xl font-bold tracking-tight text-[var(--foreground)]">
            Privacy Policy
          </h1>
          <p class="text-sm sm:text-base text-[var(--muted-foreground)] leading-relaxed">
            This Privacy Policy describes Our policies and procedures regarding Your information when You use Kuroto and tells You about Your privacy rights.
          </p>
        </header>

        <div class="space-y-7 text-sm sm:text-base leading-relaxed text-[var(--muted-foreground)]">
          <section class="space-y-3">
            <h2 class="text-lg font-bold tracking-tight text-[var(--foreground)]">Interpretation and Definitions</h2>
            <ul class="apple-inset rounded-2xl p-4 sm:p-5 space-y-3 text-sm">
              <li>
                <p><strong class="text-[var(--foreground)]">Service</strong> refers to Kuroto, an open-source anime &amp; manga web interface.</p>
              </li>
              <li>
                <p><strong class="text-[var(--foreground)]">Local Storage Data</strong> refers to watch history, reading progress, watchlists, and playback preferences stored locally in your browser.</p>
              </li>
              <li>
                <p><strong class="text-[var(--foreground)]">Optional Cloud Sync</strong> refers to AniList OAuth integration if you choose to sign in with an AniList account.</p>
              </li>
            </ul>
          </section>

          <section class="space-y-3">
            <h2 class="text-lg font-bold tracking-tight text-[var(--foreground)]">Browser &amp; API Privacy</h2>
            <p>
              Kuroto works out-of-the-box without requiring account registration. Watchlists, ratings, Continue Watching, and Continue Reading progress are stored directly on your device via browser
              <code class="rounded-md bg-[var(--apple-fill)] px-1.5 py-0.5 text-xs font-mono text-[var(--foreground)]">localStorage</code>
              unless you explicitly choose to link your AniList account.
            </p>
            <p>
              Metadata queries, subtitle fetches, and stream proxy requests are relayed solely to deliver playback and manga chapter pages and are not sold or shared with advertisers.
            </p>
          </section>

          <section class="space-y-2.5">
            <h2 class="text-lg font-bold tracking-tight text-[var(--foreground)]">Third-Party Services</h2>
            <p>
              Kuroto indexes public metadata from AniList, AniZip, Jikan, AniSkip, and open manga catalogs. Third-party embed providers operate under their own privacy terms.
            </p>
          </section>

          <section class="space-y-3 border-t border-[var(--border)] pt-6">
            <h2 class="text-lg font-bold tracking-tight text-[var(--foreground)]">Contact &amp; Source</h2>
            <div class="apple-inset rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <span class="text-sm font-medium text-[var(--foreground)]">GitHub Repository</span>
              <a
                href="https://github.com/mrcuriousmind3-web/Kuroto"
                rel="external nofollow noopener"
                target="_blank"
                class="text-sm font-semibold text-[var(--primary)] hover:underline underline-offset-4 break-all"
              >
                https://github.com/mrcuriousmind3-web/Kuroto
              </a>
            </div>
          </section>
        </div>
      </article>
    </div>
  </main>
</template>
