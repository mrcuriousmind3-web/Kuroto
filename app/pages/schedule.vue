<template>
  <div class="min-h-screen bg-[var(--background)] pt-20 pb-24 text-[var(--foreground)]">
    <!-- Clean Header -->
    <div class="border-b border-[var(--border)] bg-[var(--apple-surface)] py-10 sm:py-14">
      <div class="mx-auto max-w-5xl px-4 text-center sm:px-6">
        <div class="mb-2 inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-3 py-1 text-[11px] font-bold tracking-wider text-primary uppercase">
          Weekly Calendar
        </div>
        <h1 class="text-3xl font-bold tracking-tight text-[var(--foreground)] sm:text-5xl">
          Weekly Schedule
        </h1>
        <p class="mt-2 text-sm font-medium text-[var(--muted-foreground)] sm:text-base">
          Keep track of your favorite anime airing times in your local timezone
        </p>
      </div>
    </div>

    <div class="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div v-if="error" class="apple-sheet rounded-2xl p-8 text-center text-sm font-semibold text-red-500">
        {{ error }}
      </div>

      <div v-else>
        <!-- Calendar Day Strip -->
        <div
          class="mb-10 flex items-center justify-start gap-2.5 overflow-x-auto no-scrollbar pb-2 md:justify-center"
          role="tablist"
        >
          <button
            v-for="day in weekDays"
            :key="day.dateString"
            :aria-label="day.dateString"
            role="tab"
            :aria-selected="activeDateString === day.dateString"
            class="relative flex min-w-[74px] flex-col items-center justify-center gap-0.5 rounded-2xl border px-4 py-3 transition-colors duration-150 cursor-pointer"
            :class="activeDateString === day.dateString
              ? 'border-primary bg-primary text-white shadow-sm'
              : 'border-[var(--border)] bg-[var(--apple-surface)] text-[var(--foreground)] hover:border-primary/40'"
            @click="activeDateString = day.dateString"
          >
            <span
              v-if="day.isToday"
              aria-hidden="true"
              class="absolute top-2 right-2 size-1.5 rounded-full"
              :class="activeDateString === day.dateString ? 'bg-white' : 'bg-primary'"
            />
            <span
              class="text-[11px] font-bold tracking-wider uppercase"
              :class="activeDateString === day.dateString ? 'text-white/90' : 'text-[var(--muted-foreground)]'"
            >
              {{ day.dayName }}
            </span>
            <span class="text-lg font-extrabold tracking-tight">
              {{ day.dayOfMonth }}
            </span>
          </button>
        </div>

        <!-- Schedule List -->
        <div v-if="filteredSchedules.length === 0" class="apple-sheet rounded-[24px] p-12 text-center text-sm font-medium text-[var(--muted-foreground)]">
          No anime scheduled for this day.
        </div>

        <div v-else class="grid grid-cols-1 gap-4 md:grid-cols-2">
          <NuxtLink
            v-for="item in filteredSchedules"
            :key="item.id"
            :to="`/anime/${item.media.id}`"
            class="apple-sheet group relative flex items-center gap-4 rounded-[22px] p-3.5 transition-colors duration-150 hover:border-primary/45"
            :class="isNextAiring(item) ? 'ring-2 ring-primary/60' : ''"
          >
            <!-- Cover Poster -->
            <div class="relative h-28 w-20 shrink-0 overflow-hidden rounded-2xl bg-[var(--apple-fill)] shadow-sm">
              <img
                :src="item.media.coverImage?.large"
                :alt="getMediaTitle(item.media)"
                loading="lazy"
                class="h-full w-full object-cover"
              />
            </div>

            <!-- Metadata -->
            <div class="flex min-w-0 flex-1 flex-col gap-1.5">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                  <span class="rounded-full bg-[var(--apple-fill)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--foreground)]">
                    {{ formatTime(item.airingAt) }}
                  </span>
                  <span class="text-xs font-semibold text-primary">
                    EP {{ item.episode }}
                  </span>
                </div>

                <span
                  v-if="isNextAiring(item)"
                  class="rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-white uppercase shadow-sm"
                >
                  Airing Next
                </span>
                <span
                  v-else
                  class="rounded-full border border-[var(--border)] bg-[var(--apple-surface-subtle)] px-2 py-0.5 text-[10px] font-semibold"
                  :class="item.timeUntilAiring < 0 ? 'text-[var(--muted-foreground)]' : 'text-emerald-600 dark:text-emerald-400'"
                >
                  {{ getStatusText(item) }}
                </span>
              </div>

              <h3 class="truncate text-base font-bold text-[var(--foreground)] transition-colors group-hover:text-primary">
                {{ getMediaTitle(item.media) }}
              </h3>

              <p
                v-if="item.media.description"
                class="line-clamp-2 text-xs leading-relaxed text-[var(--muted-foreground)]"
                v-text="item.media.description.replace(/<[^>]+>/g, '')"
              />

              <div class="mt-0.5 flex flex-wrap items-center gap-1.5">
                <span v-if="item.media.format" class="apple-chip !px-2 !py-0.5 text-[10px]">
                  {{ item.media.format }}
                </span>
                <span v-if="item.media.status" class="apple-chip !px-2 !py-0.5 text-[10px] text-[var(--muted-foreground)]">
                  {{ item.media.status }}
                </span>
              </div>
            </div>
          </NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

const activeDateString = ref('')

const formatDateString = (date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const dateVal = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${dateVal}`
}

const { data: apiResponse, error } = await useFetch('/api/schedule')
const schedules = computed(() => (apiResponse.value?.success ? apiResponse.value.schedules : []))

activeDateString.value = formatDateString(new Date())

onMounted(() => {
  activeDateString.value = formatDateString(new Date())
})

const weekDays = computed(() => {
  const today = new Date()
  const dayOfWeek = today.getDay()
  const distanceToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek
  const monday = new Date(today)
  monday.setDate(today.getDate() + distanceToMonday)

  const days = []
  const dayNames = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']

  for (let i = 0; i < 7; i++) {
    const current = new Date(monday)
    current.setDate(monday.getDate() + i)
    days.push({
      dayName: dayNames[current.getDay()],
      dayOfMonth: current.getDate(),
      dateString: formatDateString(current),
      isToday: current.toDateString() === today.toDateString()
    })
  }
  return days
})

const filteredSchedules = computed(() => {
  return schedules.value.filter(item => formatDateString(new Date(item.airingAt * 1000)) === activeDateString.value)
    .sort((a, b) => a.airingAt - b.airingAt)
})

const airingNextItem = computed(() => {
  const upcoming = schedules.value
    .filter(item => item.timeUntilAiring > 0 && item.media?.status !== 'HIATUS')
    .sort((a, b) => a.airingAt - b.airingAt)
  return upcoming[0] || null
})

const isNextAiring = (item) => airingNextItem.value && airingNextItem.value.id === item.id
const getMediaTitle = (media) => media.title.english || media.title.userPreferred || media.title.romaji
const formatTime = (timestamp) => new Date(timestamp * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })
const getStatusText = (item) => {
  if (item.timeUntilAiring < 0) return 'Aired'
  if (isNextAiring(item)) return 'Airing Next'
  return 'Upcoming'
}
</script>
