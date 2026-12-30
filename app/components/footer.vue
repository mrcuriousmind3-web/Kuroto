<script setup>
import { ref, computed } from 'vue'
import { CONTACT_PERKS_URL } from '~/composables/useProfile'

const config = useRuntimeConfig()
const currentYear = new Date().getFullYear()
const primaryCloudflareUrl = config.public.cloudflareUrl || 'https://kuroto.mrcuriousmind3.workers.dev'
const backupUrls = computed(() => {
  const list = Array.isArray(config.public.backupUrls) ? config.public.backupUrls : []
  if (list.length) return list
  return [
    'https://kuroto.mrcuriousmind3.workers.dev',
    'https://kuroto-alt.mrcuriousmind3.workers.dev',
    'https://kuroto-watch.mrcuriousmind3.workers.dev',
    'https://kuroto-live.mrcuriousmind3.workers.dev'
  ]
})

const copiedMirror = ref(false)
let copyTimer = null

const footerLinks = ref([
  { label: 'Source Code', action: config.public.restatusUrl || 'https://github.com/mrcuriousmind3-web/Kuroto' },
  { label: 'Primary (CF)', action: 'https://kuroto.mrcuriousmind3.workers.dev' },
  { label: 'Mirror Alt', action: 'https://kuroto-alt.mrcuriousmind3.workers.dev' },
  { label: 'Mirror Watch', action: 'https://kuroto-watch.mrcuriousmind3.workers.dev' },
  { label: 'Mirror Live', action: 'https://kuroto-live.mrcuriousmind3.workers.dev' },
  { label: 'Profile Studio', action: '/profile' },
  { label: 'Contact for Perks', action: CONTACT_PERKS_URL },
  { label: 'Terms', action: '/terms' },
  { label: 'Privacy', action: '/privacy' },
  { label: 'Start Page', action: '/' },
  { label: 'API Health', action: '/api/health' }
])

async function copyAllMirrors() {
  if (typeof navigator === 'undefined' || !navigator.clipboard) return
  try {
    await navigator.clipboard.writeText(backupUrls.value.join('\n'))
    copiedMirror.value = true
    if (copyTimer) clearTimeout(copyTimer)
    copyTimer = setTimeout(() => { copiedMirror.value = false }, 2200)
  } catch {}
}
</script>

<template>
  <footer class="relative mt-12 border-t border-[var(--border)] bg-[var(--apple-surface)] pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:pb-8 lg:pl-[90px]">
    <div class="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div class="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <div class="max-w-xl">
          <img src="/logo.svg" alt="Kuroto" class="kuroto-logo-dark mb-2 h-10 w-auto sm:h-12">
          <img src="/logo-light.svg" alt="Kuroto" class="kuroto-logo-light mb-2 h-10 w-auto sm:h-12">
          <p class="mt-2.5 text-xs leading-relaxed text-[var(--muted-foreground)] sm:text-sm">
            Ad-free HD anime streaming &amp; manga reader powered by open-source APIs on Cloudflare Workers with backup mirrors.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <a
            href="https://github.com/mrcuriousmind3-web/Kuroto"
            target="_blank"
            rel="noopener noreferrer"
            class="apple-pill inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[var(--foreground)]"
            aria-label="GitHub"
          >
            <svg class="size-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.04 0 0 .97-.31 3.18 1.18a11.05 11.05 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.58.23 2.75.11 3.04.74.8 1.19 1.83 1.19 3.08 0 4.41-2.69 5.39-5.26 5.67.41.36.78 1.06.78 2.13 0 1.54-.01 2.78-.01 3.16 0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/>
            </svg>
            <span>GitHub</span>
          </a>

          <button
            type="button"
            @click="copyAllMirrors"
            class="apple-chip cursor-pointer px-3.5 py-2 text-xs font-semibold text-primary"
            :title="`Copy backup URLs starting with ${primaryCloudflareUrl}`"
          >
            <span>{{ copiedMirror ? '✓ Copied All Backup URLs' : 'Copy All Backup URLs' }}</span>
          </button>
        </div>
      </div>

      <div class="mt-6 border-t border-[var(--border)] pt-5">
        <div class="flex flex-col justify-between gap-3 text-xs text-[var(--muted-foreground)] sm:flex-row sm:items-center">
          <div>
            <p class="font-medium text-[var(--foreground)]">© {{ currentYear }} Kuroto. All rights reserved.</p>
            <p class="mt-0.5 text-[11px] text-[var(--muted-foreground)]">
              Kuroto indexes metadata and third-party media links without storing media files locally.
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-x-5 gap-y-2">
            <template v-for="link in footerLinks" :key="link.action">
              <a
                v-if="link.action.startsWith('http') || link.action.startsWith('/api/')"
                :href="link.action"
                target="_blank"
                rel="noopener noreferrer"
                class="text-xs font-medium text-[var(--muted-foreground)] transition-colors hover:text-primary"
              >
                {{ link.label }}
              </a>
              <NuxtLink
                v-else
                :to="link.action"
                class="text-xs font-medium text-[var(--muted-foreground)] transition-colors hover:text-primary"
              >
                {{ link.label }}
              </NuxtLink>
            </template>
          </div>
        </div>
      </div>
    </div>
  </footer>
</template>
