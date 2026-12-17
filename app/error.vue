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
    <div class="flex w-full min-h-screen flex-col items-center justify-center bg-[var(--background)] text-[var(--foreground)] px-4 py-24">
      <div class="apple-sheet rounded-[28px] p-8 sm:p-10 max-w-lg w-full text-center space-y-6">
        <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[rgba(var(--primary-rgb),0.12)] border border-[rgba(var(--primary-rgb),0.25)]">
          <img src="/kuroto-bunny.svg" alt="Kuroto" class="h-9 w-9" />
        </div>

        <div class="space-y-2">
          <div class="inline-flex items-center justify-center rounded-full bg-[rgba(var(--primary-rgb),0.12)] px-3.5 py-1 text-xs font-bold tracking-wide text-[var(--primary)]">
            Error {{ error?.statusCode || 500 }}
          </div>
          <h1 class="text-xl sm:text-2xl font-bold tracking-tight text-[var(--foreground)]">
            {{
              error?.statusCode === 404
                ? 'Page Not Found'
                : 'Something went wrong'
            }}
          </h1>
          <p class="text-sm text-[var(--muted-foreground)] leading-relaxed">
            {{
              error?.statusCode === 404
                ? "We couldn't find the page you're looking for. Please check the URL or head back home."
                : (error?.statusMessage || 'An unexpected error occurred.')
            }}
          </p>
        </div>

        <div class="flex items-center justify-center gap-3 pt-1">
          <button
            type="button"
            class="apple-btn-primary px-6 py-2.5 text-sm font-semibold"
            @click="handleError"
          >
            Back to Kuroto
          </button>
          <NuxtLink
            to="/home"
            class="apple-btn-secondary px-5 py-2.5 text-sm font-semibold"
          >
            Home Feed
          </NuxtLink>
        </div>
      </div>
    </div>
  </NuxtLayout>
</template>
