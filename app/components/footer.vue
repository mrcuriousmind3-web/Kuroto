<script setup>
import { ref } from 'vue'
import { CONTACT_PERKS_URL } from '~/composables/useProfile'

const config = useRuntimeConfig()
const currentYear = new Date().getFullYear()
const cloudflareMirrorUrl = config.public.cloudflareUrl || 'https://kuroto.mrcuriousmind3.workers.dev'
const copiedMirror = ref(false)
let copyTimer = null

const footerLinks = ref([
  { label: 'Source Code', action: config.public.restatusUrl || 'https://github.com/mrcuriousmind3-web/Kuroto' },
  { label: 'Cloudflare Mirror', action: cloudflareMirrorUrl },
  { label: 'Profile Studio', action: '/profile' },
  { label: 'Contact for Perks', action: CONTACT_PERKS_URL },
  { label: 'Terms', action: '/terms' },
  { label: 'Privacy', action: '/privacy' },
  { label: 'Lander', action: '/' },
  { label: 'API Health', action: '/api/health' }
])

async function copyCloudflareLink() {
  if (typeof navigator === 'undefined' || !navigator.clipboard) return
  try {
    await navigator.clipboard.writeText(cloudflareMirrorUrl)
    copiedMirror.value = true
    if (copyTimer) clearTimeout(copyTimer)
    copyTimer = setTimeout(() => { copiedMirror.value = false }, 2200)
  } catch {}
}
</script>

<template>
  <footer class="relative mt-8 border-t border-white/5 bg-black/90 pb-[calc(3rem+env(safe-area-inset-bottom))] backdrop-blur-xl lg:pb-0">
    <div class="relative w-full px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div class="max-w-2xl">
        <img src="/logo.svg" alt="Kuroto" class="mb-2 h-12 w-auto sm:h-16">

        <p class="mt-3 text-xs leading-relaxed text-gray-400 sm:text-sm">
          Your crimson-and-black destination for ad-free anime streaming and manga reading. Discover, watch, and track seamlessly with built-in open-source APIs.
        </p>

        <div class="mt-4 flex gap-3 sm:mt-6 sm:gap-4">
          <a
            href="https://github.com/mrcuriousmind3-web/Kuroto"
            target="_blank"
            rel="noopener noreferrer"
            class="group rounded-lg p-1.5 text-gray-400 transition-all duration-300 hover:bg-primary/10 hover:text-primary sm:p-2"
            aria-label="GitHub"
          >
            <svg class="size-4 transition-transform duration-300 group-hover:scale-110 sm:size-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.04 0 0 .97-.31 3.18 1.18a11.05 11.05 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.58.23 2.75.11 3.04.74.8 1.19 1.83 1.19 3.08 0 4.41-2.69 5.39-5.26 5.67.41.36.78 1.06.78 2.13 0 1.54-.01 2.78-.01 3.16 0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/>
            </svg>
          </a>
        </div>
      </div>

      <div class="mt-4 border-t border-white/10 pt-3 sm:mt-6 sm:pt-4">
        <div class="flex flex-col gap-2 text-xs text-gray-400 sm:text-sm">
          <p>© {{ currentYear }} Kuroto. All rights reserved.</p>

          <p class="text-[10px] leading-relaxed text-gray-500 sm:text-xs">
            Kuroto does not store any media files on our server; we index and stream media links provided by 3rd party services.
          </p>

          <div class="flex flex-wrap items-center gap-3 sm:gap-6">
            <template v-for="link in footerLinks" :key="link.action">
              <a
                v-if="link.action.startsWith('http') || link.action.startsWith('/api/')"
                :href="link.action"
                target="_blank"
                rel="noopener noreferrer"
                class="text-xs text-gray-400 transition-colors duration-300 hover:text-primary sm:text-sm"
              >
                {{ link.label }}
              </a>
              <NuxtLink
                v-else
                :to="link.action"
                class="text-xs text-gray-400 transition-colors duration-300 hover:text-primary sm:text-sm"
              >
                {{ link.label }}
              </NuxtLink>
            </template>

            <button
              type="button"
              @click="copyCloudflareLink"
              class="inline-flex items-center gap-1.5 rounded-md border border-primary/40 bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary/20"
              :title="`Copy ${cloudflareMirrorUrl}`"
            >
              <span>{{ copiedMirror ? 'Copied Cloudflare Link!' : 'Copy Cloudflare Link' }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </footer>
</template>
