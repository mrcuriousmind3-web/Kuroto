<template>
  <div class="anime-rating c-8446c5" :class="{ 'is-rated': userRating > 0 }">
    <span aria-hidden="true" class="ar-arc c-8446c5"></span>
    <span aria-hidden="true" class="ar-dots c-8446c5"></span>
    <div class="ar-head c-8446c5">
      <span class="ar-tag c-8446c5">{{ userRating ? `Your rating · ${formatRatingLabel(userRating)}` : 'Rate this anime' }}</span>
      <span class="ar-side c-8446c5">
        <button v-if="userRating" type="button" class="ar-clear c-8446c5" aria-label="Remove rating" @click="$emit('clear')">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="lucide-icon lucide lucide-x size-3">
            <path d="M18 6 6 18"></path>
            <path d="m6 6 12 12"></path>
          </svg>
        </button>
      </span>
    </div>
    <div aria-label="Rate this anime from 1 to 10 (half a star = 1 point)" class="ar-stars c-8446c5" role="group" @mouseleave="$emit('hover', 0)">
      <div class="ar-star c-8446c5" v-for="n in 5" :key="n">
        <svg aria-hidden="true" class="lucide-icon lucide lucide-star size-6 text-zinc-700" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg">
          <path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"></path>
        </svg>
        <span v-if="ratingPreviewValue >= n * 2" class="ar-fill c-8446c5">
          <svg aria-hidden="true" class="lucide-icon lucide lucide-star size-6 fill-amber-400 text-amber-400" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg">
            <path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"></path>
          </svg>
        </span>
        <span v-else-if="ratingPreviewValue === n * 2 - 1" class="ar-fill ar-fill-half c-8446c5">
          <svg aria-hidden="true" class="lucide-icon lucide lucide-star size-6 fill-amber-400 text-amber-400" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg">
            <path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"></path>
          </svg>
        </span>
        <button :aria-label="`Rate ${n * 2 - 1} out of 10`" class="ar-zone ar-zone-l c-8446c5" @click="$emit('rate', n * 2 - 1)" @mouseenter="$emit('hover', n * 2 - 1)"></button>
        <button :aria-label="`Rate ${n * 2} out of 10`" class="ar-zone ar-zone-r c-8446c5" @click="$emit('rate', n * 2)" @mouseenter="$emit('hover', n * 2)"></button>
      </div>
    </div>
    <div class="ar-caption c-8446c5">
      <template v-if="hoverRating">
        <span class="ar-hover-label text-[11px] font-semibold tracking-wide text-amber-400 c-8446c5">{{ formatRatingLabel(hoverRating) }}</span>
      </template>
      <template v-else>
        <svg aria-hidden="true" class="lucide-icon lucide lucide-star size-3 fill-amber-400 text-amber-400" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg">
          <path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"></path>
        </svg>
        <span class="ar-avg c-8446c5">{{ displayAvg }}</span>
        <span class="ar-votes c-8446c5">· {{ displayVotes }} votes</span>
      </template>
    </div>
  </div>
</template>

<script setup>
defineProps({
  userRating: { type: Number, default: 0 },
  hoverRating: { type: Number, default: 0 },
  ratingPreviewValue: { type: Number, default: 0 },
  displayAvg: { type: [String, Number], default: '0.0' },
  displayVotes: { type: Number, default: 0 },
  formatRatingLabel: { type: Function, required: true },
})

defineEmits(['rate', 'clear', 'hover'])
</script>
