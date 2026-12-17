<script setup lang="ts">
import { useRouter, useRoute } from 'vue-router'
import { useAuth } from '~/composables/useAuth'

const router = useRouter()
const route = useRoute()

onMounted(async () => {
  const { init } = useAuth()
  await init()
  router.replace(route.query.code ? '/settings' : '/')
})
</script>

<template>
  <div class="flex items-center justify-center min-h-screen bg-[var(--background)] text-[var(--foreground)] px-4">
    <div class="apple-sheet rounded-[28px] px-8 py-9 flex flex-col items-center gap-4 text-center max-w-sm w-full">
      <div class="relative">
        <img src="/kuroto-bunny.svg" alt="Kuroto" class="h-14 w-14 rounded-2xl shadow-md" />
        <span class="absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-2 border-[var(--background)] bg-[var(--primary)] animate-ping" />
      </div>
      <div class="space-y-1">
        <h1 class="text-base font-bold tracking-tight text-[var(--foreground)]">Signing you in</h1>
        <p class="text-xs text-[var(--muted-foreground)]">Syncing your Kuroto session and preferences…</p>
      </div>
    </div>
  </div>
</template>
