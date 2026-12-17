<template>
  <main class="flex-1 pt-24 pb-20 px-4 sm:px-6 text-[var(--foreground)]">
    <div class="mx-auto max-w-4xl space-y-6">
      <!-- Breadcrumb -->
      <nav class="flex items-center gap-2 text-xs font-medium text-[var(--muted-foreground)]">
        <NuxtLink to="/home" class="hover:text-[var(--foreground)] transition-colors">Home</NuxtLink>
        <span>/</span>
        <span class="text-[var(--foreground)] font-semibold">Terms and Conditions</span>
      </nav>

      <!-- Apple Document Sheet -->
      <article class="apple-sheet rounded-[28px] p-6 sm:p-10 space-y-8">
        <header class="space-y-3 border-b border-[var(--border)] pb-6">
          <div class="inline-flex items-center gap-2 rounded-full bg-[rgba(var(--primary-rgb),0.12)] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--primary)]">
            Legal Document
          </div>
          <h1 class="text-2xl sm:text-4xl font-bold tracking-tight text-[var(--foreground)]">
            Kuroto Terms and Conditions of Use
          </h1>
          <p class="text-sm text-[var(--muted-foreground)]">
            Please review the terms governing access to Kuroto's open-source web interface and metadata index.
          </p>
        </header>

        <div class="space-y-7 text-sm sm:text-base leading-relaxed text-[var(--muted-foreground)]">
          <section class="space-y-2.5">
            <h2 class="text-lg font-bold tracking-tight text-[var(--foreground)]">1. Terms</h2>
            <p>
              By accessing Kuroto, you are agreeing to be bound by these Website Terms and Conditions of Use and agree that you are responsible for compliance with any applicable local laws. The materials contained in this Website are protected by applicable copyright and trade mark law.
            </p>
          </section>

          <section class="space-y-3">
            <h2 class="text-lg font-bold tracking-tight text-[var(--foreground)]">2. Use License</h2>
            <p>Permission is granted for personal, non-commercial transitory viewing only on Kuroto. Under this license you may not:</p>
            <ul class="apple-inset rounded-2xl p-4 sm:p-5 space-y-2 list-disc list-inside text-sm text-[var(--foreground)]/90">
              <li>modify or redistribute site assets commercially;</li>
              <li>use the materials for any commercial purpose or public display;</li>
              <li>remove any copyright or attribution notices; or</li>
              <li>abuse upstream media APIs indexed by the interface.</li>
            </ul>
          </section>

          <section class="space-y-2.5">
            <h2 class="text-lg font-bold tracking-tight text-[var(--foreground)]">3. Disclaimer</h2>
            <p>
              All links and stream indexes accessible via Kuroto are provided "as is". Kuroto does not host media files on its own servers and makes no warranties concerning the reliability or availability of third-party streams or metadata feeds.
            </p>
          </section>

          <section class="space-y-2.5">
            <h2 class="text-lg font-bold tracking-tight text-[var(--foreground)]">4. Limitations</h2>
            <p>
              In no event shall Kuroto or its contributors be accountable for damages arising out of the use or inability to use the materials available through the platform.
            </p>
          </section>

          <section class="space-y-2.5 border-t border-[var(--border)] pt-6">
            <h2 class="text-lg font-bold tracking-tight text-[var(--foreground)]">5. Your Privacy</h2>
            <p>
              Please read our
              <NuxtLink to="/privacy" class="font-semibold text-[var(--primary)] hover:underline underline-offset-4">
                Privacy Policy
              </NuxtLink>.
            </p>
          </section>
        </div>
      </article>
    </div>
  </main>
</template>
