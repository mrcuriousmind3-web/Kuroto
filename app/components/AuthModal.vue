<template>
  <Transition name="fade">
    <div
      v-if="showAuthModal"
      id="bits-c3"
      data-slot="dialog-overlay"
      class="fixed inset-0 z-[10001] bg-black/60"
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
      class="auth-panel apple-popover fixed top-[50%] left-[50%] z-[10002] grid w-full max-w-[calc(100%-2rem)] overflow-hidden rounded-[28px] p-0 sm:max-w-[440px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bits-c5"
      aria-describedby="bits-c6"
      data-dialog-content=""
      data-state="open"
      tabindex="-1"
      style="pointer-events: auto; contain: layout style;"
    >
      <div class="relative w-full px-6 pt-7 pb-6 sm:px-7">
        <div class="mb-5 flex items-center gap-3.5">
          <img src="/favicon.svg" alt="Kuroto" class="h-12 w-12 shrink-0 rounded-2xl border border-[var(--border)] object-contain shadow-md" />
          <div>
            <div class="text-xl font-bold tracking-tight text-[var(--foreground)]">
              Kuroto Account
            </div>
            <p class="text-xs font-medium text-[var(--muted-foreground)]">
              Sync watchlist, progress, profile &amp; chat
            </p>
          </div>
        </div>

        <!-- Top section switcher: Kuroto Account vs AniList -->
        <div class="auth-tabs c-1l8dgc0">
          <button
            type="button"
            class="auth-tab c-1l8dgc0"
            :class="{ 'is-active': activeSection === 'local' }"
            @click="activeSection = 'local'; errorMsg = ''"
          >
            Kuroto Account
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
          <div class="apple-segmented w-full">
            <button
              type="button"
              class="apple-segment flex-1"
              :class="{ 'is-active': mode === 'login' }"
              @click="mode = 'login'; errorMsg = ''"
            >
              Sign In
            </button>
            <button
              type="button"
              class="apple-segment flex-1"
              :class="{ 'is-active': mode === 'register' }"
              @click="mode = 'register'; errorMsg = ''"
            >
              Create Account
            </button>
          </div>

          <form class="space-y-3" @submit.prevent="submitLocalAuth">
            <div>
              <label for="kuroto-auth-username" class="mb-1 block text-xs font-semibold text-[var(--muted-foreground)]">Username</label>
              <input
                id="kuroto-auth-username"
                v-model="username"
                type="text"
                autocomplete="username"
                required
                placeholder="Enter username (e.g. kuroto_fan)"
                class="apple-input w-full px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label for="kuroto-auth-password" class="mb-1 block text-xs font-semibold text-[var(--muted-foreground)]">Password</label>
              <input
                id="kuroto-auth-password"
                v-model="password"
                type="password"
                :autocomplete="mode === 'login' ? 'current-password' : 'new-password'"
                required
                placeholder="At least 4 characters"
                class="apple-input w-full px-3.5 py-2.5 text-sm"
              />
            </div>

            <div v-if="mode === 'register'">
              <label for="kuroto-auth-confirm" class="mb-1 block text-xs font-semibold text-[var(--muted-foreground)]">Confirm Password</label>
              <input
                id="kuroto-auth-confirm"
                v-model="confirmPassword"
                type="password"
                autocomplete="new-password"
                required
                placeholder="Re-enter password"
                class="apple-input w-full px-3.5 py-2.5 text-sm"
              />
            </div>

            <p v-if="errorMsg" class="rounded-2xl border border-red-500/30 bg-red-500/10 px-3.5 py-2 text-xs font-medium text-red-500">
              {{ errorMsg }}
            </p>

            <button
              type="submit"
              :disabled="submitting"
              class="auth-submit c-1l8dgc0"
            >
              <svg v-if="submitting" class="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              <span>{{ submitting ? 'Saving...' : mode === 'login' ? 'Sign In' : 'Create Account & Save' }}</span>
            </button>
          </form>

          <p class="text-[11px] leading-relaxed text-[var(--muted-foreground)]">
            Your watchlist, episode progress, and player settings sync across devices via Kuroto Cloud.
          </p>
        </div>

        <div v-else class="space-y-4">
          <p class="text-sm leading-relaxed text-[var(--muted-foreground)]">
            Connect your AniList account to sync your watchlist and anime progress with AniList.
          </p>

          <button
            type="button"
            class="auth-submit c-1l8dgc0"
            @click="handleAniListLogin"
          >
            <img src="/anilist.svg" alt="AniList Logo" class="h-5 w-5 object-contain" />
            Sign In with AniList
          </button>

          <div class="border-t border-[var(--border)] pt-3 space-y-2.5">
            <label for="kuroto-anilist-token" class="block text-xs font-semibold text-[var(--muted-foreground)]">
              Or connect with an AniList Token
            </label>
            <input
              id="kuroto-anilist-token"
              v-model="anilistToken"
              type="password"
              autocomplete="off"
              placeholder="Paste AniList access token"
              class="apple-input w-full px-3.5 py-2 text-sm"
            />
            <p v-if="errorMsg" class="rounded-2xl border border-red-500/30 bg-red-500/10 px-3.5 py-2 text-xs font-medium text-red-500">
              {{ errorMsg }}
            </p>
            <button
              type="button"
              :disabled="connectingToken"
              class="apple-btn-secondary w-full rounded-full py-2 text-xs font-semibold disabled:opacity-50"
              @click="submitAniListToken"
            >
              {{ connectingToken ? 'Verifying token...' : 'Connect AniList Token' }}
            </button>
          </div>
        </div>

        <button
          type="button"
          class="apple-btn-secondary mt-3 w-full py-2.5 text-xs"
          @click="closeModal"
        >
          Continue Without Signing In
        </button>
      </div>

      <div class="sr-only">
        <div id="bits-c5" role="heading" aria-level="2">Sign In</div>
        <div id="bits-c6">Sign in with a Kuroto username and password or AniList.</div>
      </div>

      <button
        id="bits-c7"
        type="button"
        class="absolute top-4 end-4 flex size-8 items-center justify-center rounded-full bg-[var(--apple-fill)] text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]"
        @click="closeModal"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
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

const { showAuthModal, login, loginLocal, registerLocal, init } = useAuth()

const activeSection = ref('local')
const mode = ref('login')
const username = ref('')
const password = ref('')
const confirmPassword = ref('')
const anilistToken = ref('')
const submitting = ref(false)
const connectingToken = ref(false)
const errorMsg = ref('')

const closeModal = () => {
  showAuthModal.value = false
  errorMsg.value = ''
}

const handleAniListLogin = () => {
  closeModal()
  login()
}

const submitAniListToken = async () => {
  errorMsg.value = ''
  const raw = anilistToken.value.trim()
  if (!raw || raw.length < 20) {
    errorMsg.value = 'Paste a valid AniList access token.'
    return
  }
  connectingToken.value = true
  try {
    await $fetch('/api/auth/anilist/token', {
      method: 'POST',
      credentials: 'include',
      body: { token: raw }
    })
    anilistToken.value = ''
    await init(true)
    closeModal()
  } catch (err) {
    errorMsg.value = err?.data?.statusMessage || err?.statusMessage || err?.message || 'Could not verify AniList token.'
  } finally {
    connectingToken.value = false
  }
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
