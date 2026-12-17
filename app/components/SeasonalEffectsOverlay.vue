<script setup>
import { computed } from 'vue'
import { useSeasonEffects } from '~/composables/useSeasonEffects'

const { activeSeason } = useSeasonEffects()

const PARTICLES_BY_SEASON = {
  christmas: ['❄️', '❅', '❄️', '✨', '🎄', '❄️', '🎁', '❄️'],
  winter: ['❄️', '❅', '❆', '❄️', '✦'],
  spring: ['🌸', '🌺', '🌸', '🌷', '✨'],
  summer: ['✨', '☀️', '🌊', '✨', '🌴'],
  autumn: ['🍁', '🍂', '🍁', '🌰', '✨'],
  'back-to-school': ['🎒', '✏️', '🌸', '📚', '✨', '📝']
}

const particles = computed(() => {
  const glyphs = PARTICLES_BY_SEASON[activeSeason.value]
  if (!glyphs) return []
  return Array.from({ length: 24 }, (_, i) => {
    const glyph = glyphs[i % glyphs.length]
    const left = ((i * 37 + 11) % 96) + 2
    const delay = -((i * 1.37) % 14)
    const duration = 9 + ((i * 1.9) % 8)
    const size = 12 + ((i * 5) % 12)
    const drift = ((i % 2 === 0 ? 1 : -1) * (18 + (i * 7) % 28))
    return { id: `${activeSeason.value}-${i}`, glyph, left, delay, duration, size, drift }
  })
})

const festiveBulbs = computed(() => {
  if (activeSeason.value !== 'christmas') return []
  const colors = ['#ef4444', '#22c55e', '#fbbf24', '#f87171', '#38bdf8']
  return Array.from({ length: 22 }, (_, i) => ({
    id: i,
    color: colors[i % colors.length],
    delay: `${(i % 4) * 0.45}s`
  }))
})
</script>

<template>
  <ClientOnly>
    <div
      v-if="activeSeason !== 'off'"
      class="pointer-events-none fixed inset-0 z-[45] overflow-hidden select-none"
      aria-hidden="true"
    >
      <!-- Twinkling Christmas String Lights at very top -->
      <div
        v-if="activeSeason === 'christmas'"
        class="fixed top-0 left-0 right-0 z-[10000] flex justify-around px-2 pt-0.5 opacity-85"
      >
        <span
          v-for="b in festiveBulbs"
          :key="b.id"
          class="size-2 rounded-full animate-pulse"
          :style="{
            backgroundColor: b.color,
            boxShadow: `0 0 10px ${b.color}, 0 0 18px ${b.color}`,
            animationDelay: b.delay
          }"
        />
      </div>

      <!-- Summer Golden Top Lens Rays -->
      <div
        v-if="activeSeason === 'summer'"
        class="fixed -top-24 right-8 h-72 w-72 rounded-full bg-gradient-to-br from-amber-300/20 via-orange-500/10 to-transparent blur-3xl"
      />

      <!-- Drifting / Falling Seasonal Particles -->
      <span
        v-for="p in particles"
        :key="p.id"
        class="kuroto-season-particle"
        :style="{
          left: `${p.left}%`,
          fontSize: `${p.size}px`,
          animationDuration: `${p.duration}s`,
          animationDelay: `${p.delay}s`,
          '--kuroto-drift': `${p.drift}px`
        }"
      >
        {{ p.glyph }}
      </span>
    </div>
  </ClientOnly>
</template>

<style scoped>
.kuroto-season-particle {
  position: absolute;
  top: -40px;
  opacity: 0.78;
  will-change: transform, opacity;
  animation-name: kurotoSeasonFall;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
  filter: drop-shadow(0 2px 6px rgba(0, 0, 0, 0.35));
}

@keyframes kurotoSeasonFall {
  0% {
    transform: translate3d(0, -40px, 0) rotate(0deg);
    opacity: 0;
  }
  10% {
    opacity: 0.85;
  }
  50% {
    transform: translate3d(var(--kuroto-drift, 20px), 52vh, 0) rotate(180deg);
    opacity: 0.82;
  }
  90% {
    opacity: 0.72;
  }
  100% {
    transform: translate3d(calc(var(--kuroto-drift, 20px) * -0.5), 106vh, 0) rotate(360deg);
    opacity: 0;
  }
}
</style>
