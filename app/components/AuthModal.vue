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
      class="auth-panel fixed top-[50%] left-[50%] z-[10002] grid w-full max-w-[calc(100%-2rem)] gap-4 overflow-hidden rounded-xl border border-primary/25 bg-[#09090b] p-0 text-white shadow-2xl shadow-primary/15 sm:max-w-[430px]"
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

      <div class="c-1l8dgc0 relative overflow-hidden">
        <div class="c-1l8dgc0 pointer-events-auto relative w-full px-7 pt-7 pb-7">
          <div class="c-1l8dgc0 mb-5 flex items-center gap-3">
            <img src="/favicon.svg" alt="Kuroto" class="h-10 w-10 rounded-lg border border-primary/30 object-contain" />
            <div>
              <div class="c-1l8dgc0 text-xl font-black tracking-tight text-white">
                Kuroto Account
              </div>
              <p class="c-1l8dgc0 text-xs font-medium text-primary/90">
                Save progress, watchlist &amp; anime settings
              </p>
            </div>
          </div>

          <!-- Top section switcher: Kuroto Account vs AniList -->
          <div class="auth-tabs c-1l8dgc0 mb-4">
            <button
              type="button"
              class="auth-tab c-1l8dgc0"
              :class="{ 'is-active': activeSection === 'local' }"
              @click="activeSection = 'local'; errorMsg = ''"
            >
              Username &amp; Password
            </button>
            <button
              type="button"
              class="auth-tab c-1l8dgc0"
              :class="{ 'is-active': activeSection === 'anilist' }"
              @click="activeSection = 'anilist'; errorMsg = ''"
            >
              AniList Sync
            </button>
          </div>

          <div v-if="activeSection === 'local'" class="space-y-4">
            <div class="flex rounded-lg border border-white/10 bg-black/50 p-1">
              <button
                type="button"
                class="flex-1 rounded-md py-1.5 text-xs font-bold transition-colors"
                :class="mode === 'login' ? 'bg-primary text-white shadow' : 'text-zinc-400 hover:text-white'"
                @click="mode = 'login'; errorMsg = ''"
              >
                Sign In
              </button>
              <button
                type="button"
                class="flex-1 rounded-md py-1.5 text-xs font-bold transition-colors"
                :class="mode === 'register' ? 'bg-primary text-white shadow' : 'text-zinc-400 hover:text-white'"
                @click="mode = 'register'; errorMsg = ''"
              >
                Create Account
              </button>
            </div>

            <form class="space-y-3" @submit.prevent="submitLocalAuth">
              <div>
                <label for="kuroto-auth-username" class="mb-1 block text-xs font-semibold text-zinc-400">Username</label>
                <input
                  id="kuroto-auth-username"
                  v-model="username"
                  type="text"
                  autocomplete="username"
                  required
                  placeholder="Enter username (e.g. kuroto_fan)"
                  class="w-full rounded-lg border border-white/15 bg-black/60 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-primary/70 focus:outline-none"
                />
              </div>

              <div>
                <label for="kuroto-auth-password" class="mb-1 block text-xs font-semibold text-zinc-400">Password</label>
                <input
                  id="kuroto-auth-password"
                  v-model="password"
                  type="password"
                  :autocomplete="mode === 'login' ? 'current-password' : 'new-password'"
                  required
                  placeholder="At least 4 characters"
                  class="w-full rounded-lg border border-white/15 bg-black/60 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-primary/70 focus:outline-none"
                />
              </div>

              <div v-if="mode === 'register'">
                <label for="kuroto-auth-confirm" class="mb-1 block text-xs font-semibold text-zinc-400">Confirm Password</label>
                <input
                  id="kuroto-auth-confirm"
                  v-model="confirmPassword"
                  type="password"
                  autocomplete="new-password"
                  required
                  placeholder="Re-enter password"
                  class="w-full rounded-lg border border-white/15 bg-black/60 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-primary/70 focus:outline-none"
                />
              </div>

              <p v-if="errorMsg" class="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-400">
                {{ errorMsg }}
              </p>

              <button
                type="submit"
                :disabled="submitting"
                class="auth-submit c-1l8dgc0 flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-white transition-all hover:bg-primary/90 shadow-lg shadow-primary/25 disabled:opacity-50"
              >
                <svg v-if="submitting" class="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                <span>{{ submitting ? 'Saving...' : mode === 'login' ? 'Sign In' : 'Create Account & Save' }}</span>
              </button>
            </form>

            <p class="text-[11px] leading-relaxed text-zinc-500">
              Your watchlist, episode progress, and player settings sync automatically to Kuroto's Vercel cloud storage &amp; cache.
            </p>
          </div>

          <div v-else class="space-y-4">
            <p class="c-1l8dgc0 text-sm text-zinc-400 leading-relaxed">
              Connect your AniList account if you also want your watchlist and anime progress mirrored with AniList.
            </p>

            <button
              type="button"
              class="auth-submit c-1l8dgc0 flex w-full items-center justify-center gap-2.5 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary/90 shadow-lg shadow-primary/25"
              @click="handleAniListLogin"
            >
              <img src="/anilist.svg" alt="AniList Logo" class="h-5 w-5 object-contain" />
              Sign In with AniList
            </button>
          </div>

          <button
            type="button"
            class="mt-3 flex w-full items-center justify-center rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
            @click="closeModal"
          >
            Continue Locally Without Signing In
          </button>
        </div>
      </div>

      <div class="sr-only c-1l8dgc0">
        <div id="bits-c5" role="heading" aria-level="2">Sign In</div>
        <div id="bits-c6">Sign in with a Kuroto username and password or AniList.</div>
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
import { ref } from 'vue'
import { useAuth } from '~/composables/useAuth'

const { showAuthModal, login, loginLocal, registerLocal } = useAuth()

const activeSection = ref('local')
const mode = ref('login')
const username = ref('')
const password = ref('')
const confirmPassword = ref('')
const submitting = ref(false)
const errorMsg = ref('')

const closeModal = () => {
  showAuthModal.value = false
  errorMsg.value = ''
}

const handleAniListLogin = () => {
  closeModal()
  login()
}

const submitLocalAuth = async () => {
  errorMsg.value = ''
  const cleanUser = username.value.trim()
  if (cleanUser.length < 3) {
    errorMsg.value = 'Username must be at least 3 characters.'
    return
  }
  if (password.value.length < 4) {
    errorMsg.value = 'Password must be at least 4 characters.'
    return
  }
  if (mode.value === 'register' && password.value !== confirmPassword.value) {
    errorMsg.value = 'Passwords do not match.'
    return
  }

  submitting.value = true
  try {
    if (mode.value === 'register') {
      await registerLocal({
        username: cleanUser,
        password: password.value,
        displayName: cleanUser
      })
    } else {
      await loginLocal({
        username: cleanUser,
        password: password.value
      })
    }
    password.value = ''
    confirmPassword.value = ''
    closeModal()
  } catch (err) {
    errorMsg.value = err?.data?.statusMessage || err?.statusMessage || err?.message || 'Authentication failed.'
  } finally {
    submitting.value = false
  }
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
