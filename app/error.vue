<script setup lang="ts">
import type { NuxtError } from '#app'

defineProps({
  error: {
    type: Object as () => NuxtError,
    required: true
  }
})

const handleError = () => clearError({ redirect: '/' })
</script>

<template>
  <NuxtLayout name="error">
    <div
      class="flex w-full min-h-screen flex-col items-center justify-center bg-black text-white px-4"
      style="font-family: system-ui, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
    >
      <div class="text-center">
        <div class="flex items-center justify-center">
          <h1 class="m-0 mr-5 inline-block border-r border-primary/40 pr-6 align-top text-2xl leading-[49px] font-bold tracking-tight text-primary">
            {{ error?.statusCode || 500 }}
          </h1>
          <div class="inline-block h-[49px] text-left align-middle leading-[49px]">
            <h2 class="m-0 text-sm leading-[49px] font-semibold text-zinc-200">
              {{
                error?.statusCode === 404
                  ? "We couldn't find the page you're looking for, please try again later."
                  : (error?.statusMessage || "An unexpected error occurred.")
              }}
            </h2>
          </div>
        </div>
        <button
          type="button"
          class="mt-6 rounded-lg bg-primary px-5 py-2 text-xs font-bold text-white transition hover:bg-primary/90"
          @click="handleError"
        >
          Back to Kuroto
        </button>
      </div>
    </div>
  </NuxtLayout>
</template>
