<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuth } from '~/composables/useAuth'

const router = useRouter()
const route = useRoute()
const errorText = ref('')

const ERROR_MESSAGES: Record<string, string> = {
  not_configured: 'AniList OAuth is not configured on this server yet (missing ANILIST_CLIENT_ID / ANILIST_CLIENT_SECRET). You can still connect instantly by pasting an AniList token inside Sign In → AniList Sync.',
  missing_code: 'AniList did not return an authorization code. Please try again.',
  token_exchange_failed: 'Could not exchange the AniList authorization code. Check that your AniList Redirect URL matches /api/auth/anilist/callback.',
  access_denied: 'AniList sign-in was cancelled.',
  network_error: 'Could not reach AniList right now. Please try again.'
}

onMounted(async () => {
  const errKey = String(route.query.anilist_error || '')
  if (errKey) {
    errorText.value = ERROR_MESSAGES[errKey] || `AniList sign-in failed (${errKey}).`
    return
  }

  const code = String(route.query.code || '')
  if (code) {
    window.location.href = `/api/auth/anilist/callback?code=${encodeURIComponent(code)}`
    return
  }

  const { init } = useAuth()
  await init(true)
  router.replace('/settings')
})
</script>

<template>
  <div class="flex items-center justify-center min-h-screen bg-[var(--background)] text-[var(--foreground)] px-4">
    <div class="apple-sheet rounded-[28px] px-8 py-9 flex flex-col items-center gap-4 text-center max-w-md w-full">
      <div class="relative">
        <img src="/favicon.svg" alt="Kuroto" class="h-14 w-14 rounded-2xl shadow-md" />
        <span
          v-if="!errorText"
          class="absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-2 border-[var(--background)] bg-[var(--primary)] animate-ping"
        />
      </div>

      <template v-if="errorText">
        <div class="space-y-2">
          <h1 class="text-base font-bold tracking-tight text-[var(--foreground)]">AniList Sign-In Issue</h1>
          <p class="text-xs leading-relaxed text-[var(--muted-foreground)]">{{ errorText }}</p>
        </div>
        <div class="flex items-center gap-2 pt-2">
          <NuxtLink to="/home" class="apple-btn-primary rounded-full px-5 py-2 text-xs font-semibold">
            Back to Home
          </NuxtLink>
          <NuxtLink to="/settings" class="apple-btn-secondary rounded-full px-5 py-2 text-xs font-semibold">
            Settings
          </NuxtLink>
        </div>
      </template>

      <template v-else>
        <div class="space-y-1">
          <h1 class="text-base font-bold tracking-tight text-[var(--foreground)]">Signing you in</h1>
          <p class="text-xs text-[var(--muted-foreground)]">Syncing your Kuroto session and preferences…</p>
        </div>
      </template>
    </div>
  </div>
</template>
