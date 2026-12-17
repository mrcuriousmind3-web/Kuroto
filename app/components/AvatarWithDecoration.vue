<script setup>
import { computed } from 'vue'
import { STATUS_OPTIONS } from '~/composables/useProfile'

const props = defineProps({
  src: { type: String, default: '/avatar-fallback.svg' },
  alt: { type: String, default: 'Avatar' },
  decoration: { type: String, default: 'none' },
  status: { type: String, default: '' },
  sizeClass: { type: String, default: 'size-10' },
  showStatus: { type: Boolean, default: true }
})

const statusMeta = computed(() => STATUS_OPTIONS.find(s => s.id === props.status) || STATUS_OPTIONS[0])
const isLarge = computed(() => props.sizeClass.includes('20') || props.sizeClass.includes('24') || props.sizeClass.includes('16'))
const badgeSizeClass = computed(() => (isLarge.value ? 'size-5 border-[3px]' : 'size-2.5 border-[1.5px]'))
</script>

<template>
  <div class="relative inline-flex shrink-0 items-center justify-center overflow-visible" :class="sizeClass">
    <div
      v-if="decoration === 'crimson-halo'"
      aria-hidden="true"
      class="pointer-events-none absolute -inset-[4px] rounded-full border-2 border-red-500/90 shadow-[0_0_16px_rgba(239,68,68,0.85)] animate-pulse"
    />

    <div
      v-else-if="decoration === 'win98-bevel'"
      aria-hidden="true"
      class="pointer-events-none absolute -inset-[4px] bg-[#c0c0c0]"
      style="border-top: 2px solid #ffffff; border-left: 2px solid #ffffff; border-right: 2px solid #404040; border-bottom: 2px solid #404040;"
    />

    <div
      v-else-if="decoration === 'sakura-spin'"
      aria-hidden="true"
      class="k-spin-slow pointer-events-none absolute -inset-[5px] rounded-full border-2 border-dashed border-pink-400/90 shadow-[0_0_14px_rgba(244,114,182,0.7)]"
    />

    <div
      v-else-if="decoration === 'cyber-glitch'"
      aria-hidden="true"
      class="k-spin-slow pointer-events-none absolute -inset-[4px] rounded-full border-2 border-cyan-400/90 shadow-[0_0_14px_rgba(34,211,238,0.8)]"
      style="border-top-color: #ef4444; border-right-color: #22d3ee;"
    />

    <div
      v-else-if="decoration === 'void-eclipse'"
      aria-hidden="true"
      class="k-spin-slow pointer-events-none absolute -inset-[5px] rounded-full"
      style="background: conic-gradient(from 0deg, #ef4444, transparent 45%, #dc2626, transparent 90%); padding: 2px; -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude;"
    />

    <div
      v-else-if="decoration === 'dev-binary-ring'"
      aria-hidden="true"
      class="k-spin-slow pointer-events-none absolute -inset-[6px] rounded-full border-2 border-dashed border-cyan-400/90 shadow-[0_0_18px_rgba(34,211,238,0.85)]"
      style="border-left-color: #ef4444; border-bottom-color: #22d3ee;"
    />

    <svg
      v-else-if="decoration === 'dev-neon-oni'"
      aria-hidden="true"
      viewBox="0 0 100 50"
      class="pointer-events-none absolute -top-[34%] left-1/2 z-20 w-[94%] -translate-x-1/2 drop-shadow-[0_2px_10px_rgba(34,211,238,0.8)]"
    >
      <path d="M18 44 Q12 18 32 6 Q26 24 34 40 Z" fill="#09090b" stroke="#22d3ee" stroke-width="3" />
      <path d="M82 44 Q88 18 68 6 Q74 24 66 40 Z" fill="#09090b" stroke="#ef4444" stroke-width="3" />
      <circle cx="50" cy="36" r="4" fill="#22d3ee" />
    </svg>

    <template v-else-if="decoration === 'creator-mythic-aura'">
      <div
        aria-hidden="true"
        class="k-spin-slow pointer-events-none absolute -inset-[6px] rounded-full"
        style="background: conic-gradient(from 0deg, #fbbf24, #ef4444, transparent 35%, #fbbf24, #dc2626, transparent 85%); padding: 3px; -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude;"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 100 46"
        class="pointer-events-none absolute -top-[34%] left-1/2 z-20 w-[82%] -translate-x-1/2 drop-shadow-[0_2px_12px_rgba(251,191,36,0.95)]"
      >
        <path d="M10 42 L22 10 L40 28 L50 4 L60 28 L78 10 L90 42 Z" fill="#fbbf24" stroke="#ef4444" stroke-width="3" stroke-linejoin="round" />
        <circle cx="50" cy="28" r="5" fill="#dc2626" />
      </svg>
    </template>

    <template v-else-if="decoration === 'creator-bunny-empress'">
      <div
        aria-hidden="true"
        class="pointer-events-none absolute -inset-[5px] rounded-full border-2 border-amber-400/90 shadow-[0_0_20px_rgba(251,191,36,0.75)] animate-pulse"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 100 54"
        class="pointer-events-none absolute -top-[40%] left-1/2 z-20 w-[96%] -translate-x-1/2 drop-shadow-[0_2px_10px_rgba(251,191,36,0.85)]"
      >
        <ellipse cx="32" cy="26" rx="9" ry="23" transform="rotate(-14 32 26)" fill="#09090b" stroke="#fbbf24" stroke-width="3.5" />
        <ellipse cx="32" cy="26" rx="4.5" ry="15" transform="rotate(-14 32 26)" fill="#ef4444" />
        <ellipse cx="68" cy="26" rx="9" ry="23" transform="rotate(14 68 26)" fill="#09090b" stroke="#fbbf24" stroke-width="3.5" />
        <ellipse cx="68" cy="26" rx="4.5" ry="15" transform="rotate(14 68 26)" fill="#ef4444" />
        <polygon points="50,16 53,23 60,24 55,29 56,36 50,32 44,36 45,29 40,24 47,23" fill="#fbbf24" />
      </svg>
    </template>

    <svg
      v-else-if="decoration === 'bunny-ears'"
      aria-hidden="true"
      viewBox="0 0 100 50"
      class="pointer-events-none absolute -top-[34%] left-1/2 z-20 w-[92%] -translate-x-1/2 drop-shadow-[0_2px_6px_rgba(220,38,38,0.6)]"
    >
      <ellipse cx="32" cy="24" rx="9" ry="22" transform="rotate(-14 32 24)" fill="#18181b" stroke="#ef4444" stroke-width="3.5" />
      <ellipse cx="32" cy="24" rx="4.5" ry="14" transform="rotate(-14 32 24)" fill="#ef4444" opacity="0.85" />
      <ellipse cx="68" cy="24" rx="9" ry="22" transform="rotate(14 68 24)" fill="#18181b" stroke="#ef4444" stroke-width="3.5" />
      <ellipse cx="68" cy="24" rx="4.5" ry="14" transform="rotate(14 68 24)" fill="#ef4444" opacity="0.85" />
    </svg>

    <svg
      v-else-if="decoration === 'golden-crown'"
      aria-hidden="true"
      viewBox="0 0 100 46"
      class="pointer-events-none absolute -top-[32%] left-1/2 z-20 w-[78%] -translate-x-1/2 drop-shadow-[0_2px_8px_rgba(245,158,11,0.8)]"
    >
      <path d="M12 40 L20 12 L40 28 L50 6 L60 28 L80 12 L88 40 Z" fill="#f59e0b" stroke="#fef3c7" stroke-width="3" stroke-linejoin="round" />
      <circle cx="50" cy="30" r="4" fill="#ef4444" />
    </svg>

    <img
      :src="src || '/avatar-fallback.svg'"
      :alt="alt"
      class="relative z-10 h-full w-full bg-[var(--apple-fill)] object-cover"
      :class="decoration === 'win98-bevel' ? 'rounded-none' : 'rounded-full ring-2 ring-[var(--apple-canvas-elevated)]'"
    />

    <span
      v-if="showStatus && status"
      class="absolute right-0 bottom-0 z-20 rounded-full border-[var(--apple-canvas-elevated)]"
      :class="badgeSizeClass"
      :style="{ backgroundColor: statusMeta.color }"
      :title="statusMeta.label"
    />
  </div>
</template>

<style scoped>
@keyframes kSpinSlow {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
.k-spin-slow {
  animation: kSpinSlow 7s linear infinite;
}
</style>
