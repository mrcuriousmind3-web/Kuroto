<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const config = useRuntimeConfig()

const query = ref(String(route.query.q || ''))
const loading = ref(false)
const items = ref([])
const found = ref(0)

const proxyThumb = (raw) => {
  if (!raw) return ''
  let url = raw
  if (url.startsWith('/')) url = `https://cdn.atsu.moe${url}`
  else if (url.startsWith('https://atsu.moe/')) url = url.replace('https://atsu.moe/', 'https://cdn.atsu.moe/')
  return `${config.public.proxyApiBase}/proxy?url=${encodeURIComponent(url)}&ref=${encodeURIComponent('https://atsu.moe/')}`
}

const cards = computed(() =>
  items.value.map(item => ({
    id: item.id,
    href: `/manga/${item.slug || item.id}`,
    title: item.title || 'Untitled',
    cover: proxyThumb(item.cover),
    ageRating: item.type || 'Manga',
    format: item.isAdult ? '18+' : item.status || '',
    type: 'MANGA',
    isManga: true,
    isAdult: item.isAdult
  }))
)

async function runSearch(q) {
  const term = String(q || '').trim()
  if (!term) {
    items.value = []
    found.value = 0
    return
  }
  loading.value = true
  try {
    const res = await $fetch(`${config.public.mangaVaultApiBase}/atsu/search`, {
      query: { keyword: term, limit: 36 }
    })
    items.value = res?.data?.items || []
    found.value = res?.data?.found ?? items.value.length
  } catch {
    items.value = []
    found.value = 0
  } finally {
    loading.value = false
  }
}

function submitSearch() {
  router.replace({ path: '/manga/search', query: query.value.trim() ? { q: query.value.trim() } : {} })
}

watch(() => route.query.q, (val) => {
  query.value = String(val || '')
  runSearch(query.value)
}, { immediate: true })
</script>

<template>
  <div class="min-h-screen bg-black pt-24 pb-16 px-4 sm:px-8 text-white">
    <div class="mx-auto max-w-7xl">
      <div class="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 class="text-2xl font-bold tracking-tight sm:text-3xl">Manga Search</h1>
          <p v-if="query.trim()" class="mt-1 text-sm text-zinc-400">
            Found {{ found }} matches for <span class="text-primary font-semibold">"{{ query }}"</span>
          </p>
        </div>

        <form class="flex w-full max-w-md gap-2" @submit.prevent="submitSearch">
          <input
            v-model="query"
            type="text"
            placeholder="Search manga titles..."
            class="flex-1 rounded-lg border border-white/15 bg-zinc-950 px-4 py-2 text-sm text-white placeholder-zinc-500 focus:border-primary/60"
          />
          <button type="submit" class="rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-white transition hover:bg-primary/90">
            Search
          </button>
        </form>
      </div>

      <div v-if="loading" class="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        <div v-for="i in 12" :key="i" class="aspect-[3/4] animate-pulse rounded-lg bg-zinc-900" />
      </div>

      <div v-else-if="cards.length" class="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        <MediaCard v-for="card in cards" :key="card.id" :media="card" />
      </div>

      <div v-else class="py-20 text-center text-zinc-500">
        {{ query.trim() ? 'No manga matched your search.' : 'Enter a manga title above to search.' }}
      </div>
    </div>
  </div>
</template>
