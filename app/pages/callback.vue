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
  <div class="flex items-center justify-center min-h-screen bg-black text-gray-200">
    <div class="flex flex-col items-center gap-3">
      <img src="/favicon.svg" alt="Kuroto" class="h-12 w-12 animate-pulse rounded-xl" />
      <p class="text-sm text-zinc-400">Signing you in to Kuroto...</p>
    </div>
  </div>
</template>
