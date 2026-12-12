<template>
  <Transition name="fade">
    <div
      v-if="showAuthModal"
      id="bits-c3"
      data-slot="dialog-overlay"
      class="fixed inset-0 z-[10001] bg-black/95 backdrop-blur-xs"
      data-dialog-overlay=""
      data-state="open"
      style="pointer-events: auto;"
      @click="closeModal"
    ></div>
  </Transition>

  <Transition name="modal-grow">
    <div
      v-if="showAuthModal"
      id="bits-c4"
      data-slot="dialog-content"
      class="auth-panel fixed top-[50%] left-[50%] z-[10002] grid w-full max-w-[calc(100%-2rem)] gap-4 overflow-hidden rounded-xl border border-primary/25 bg-[#09090b] p-0 text-white shadow-2xl shadow-primary/15 sm:max-w-[420px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bits-c5"
      aria-describedby="bits-c6"
      data-dialog-content=""
      data-state="open"
      tabindex="-1"
      style="pointer-events: auto; contain: layout style;"
    >
      <div class="auth-edge c-1l8dgc0"></div>
      <div class="auth-hatch c-1l8dgc0"></div>
      <span class="auth-arc c-1l8dgc0"></span>
      <span class="auth-dots c-1l8dgc0"></span>

      <div class="c-1l8dgc0 relative overflow-hidden transition-[height] duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]" style="min-height: 240px;">
        <div class="c-1l8dgc0 relative flex w-full items-start">
          <div class="c-1l8dgc0 pointer-events-auto relative w-full px-7 pt-7 pb-7 opacity-100">
            <div class="c-1l8dgc0 mb-4 flex items-center gap-3">
              <img src="/favicon.svg" alt="Kuroto" class="h-10 w-10 rounded-lg border border-primary/30 object-contain" />
              <div>
                <div class="c-1l8dgc0 text-xl font-black tracking-tight text-white">
                  AniList Cloud Sync
                </div>
                <p class="c-1l8dgc0 text-xs text-primary/90 font-medium">
                  Optional Cross-Device Sync
                </p>
              </div>
            </div>

            <p class="c-1l8dgc0 mt-2 text-sm text-zinc-400 leading-relaxed">
              Your Watchlist, Continue Watching, and Preferences already save locally in your browser automatically. Sign in with AniList if you also want cloud sync across devices.
            </p>

            <div class="c-1l8dgc0 mt-6 flex flex-col gap-3">
              <button
                type="button"
                class="auth-submit c-1l8dgc0 flex w-full items-center justify-center gap-2.5 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary/90 shadow-lg shadow-primary/25"
                @click="handleLogin"
              >
                <img src="/anilist.svg" alt="AniList Logo" class="h-5 w-5 object-contain" />
                Sign In with AniList
              </button>
              <button
                type="button"
                class="flex w-full items-center justify-center rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
                @click="closeModal"
              >
                Continue Locally Without Signing In
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="sr-only c-1l8dgc0">
        <div id="bits-c5" role="heading" aria-level="2">Sign In</div>
        <div id="bits-c6">Optional AniList sync for your Kuroto library.</div>
      </div>

      <button
        id="bits-c7"
        type="button"
        class="absolute top-4 end-4 rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:outline-hidden"
        @click="closeModal"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="lucide-icon lucide lucide-x size-4">
          <path d="M18 6 6 18"></path>
          <path d="m6 6 12 12"></path>
        </svg>
        <span class="sr-only">Close</span>
      </button>
    </div>
  </Transition>
</template>

<script setup>
import { useAuth } from '~/composables/useAuth'

const { showAuthModal, login } = useAuth()

const closeModal = () => {
  showAuthModal.value = false
}

const handleLogin = () => {
  closeModal()
  login()
}
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.auth-panel {
  transform: translate(-50%, -50%);
}

.modal-grow-enter-active,
.modal-grow-leave-active {
  transition: opacity 0.25s cubic-bezier(0.16, 1, 0.3, 1),
              transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}

.modal-grow-enter-from,
.modal-grow-leave-to {
  opacity: 0;
  transform: translate(-50%, -50%) scale(0.95);
}

.modal-grow-enter-to,
.modal-grow-leave-from {
  opacity: 1;
  transform: translate(-50%, -50%) scale(1);
}
</style>
