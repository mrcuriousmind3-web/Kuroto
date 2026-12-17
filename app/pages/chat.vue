<script setup>
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import AvatarWithDecoration from '~/components/AvatarWithDecoration.vue'
import { useAuth } from '~/composables/useAuth'
import {
  useProfile,
  PRESET_BANNERS,
  PROFILE_BADGES,
  STATUS_OPTIONS
} from '~/composables/useProfile'

useHead({ title: 'Friends & Chat — Kuroto' })

const { user, localUser, localLoggedIn, openLoginModal } = useAuth()
const { profile, effectiveName, effectiveAvatar, currentStatusMeta } = useProfile()

const channels = ref([
  { id: 'channel:general', slug: 'general-lounge', name: 'General Lounge', topic: 'Hang out, talk anime, and make friends on Kuroto' },
  { id: 'channel:spoilers', slug: 'episode-spoilers', name: 'Episode Spoilers', topic: 'Discuss seasonal episodes & cliffhangers' },
  { id: 'channel:recs', slug: 'recommendations', name: 'Recommendations', topic: 'Share peak anime & hidden gems' },
  { id: 'channel:manga', slug: 'manga-club', name: 'Manga Club', topic: 'Chapters, manhwa, and light novels' },
  { id: 'channel:watchparty', slug: 'watch-party', name: 'Watch Party', topic: 'Drop episode links & watch together' }
])

const activeView = ref('channel:general') // 'friends' | 'channel:*' | 'dm:*'
const friendSubTab = ref('all') // 'all' | 'pending' | 'discover'
const mobileSidebarOpen = ref(false)

const friends = ref([])
const incoming = ref([])
const outgoing = ref([])
const directory = ref([])
const messages = ref([])
const peerCard = ref(null)

const loadingFriends = ref(false)
const loadingMessages = ref(false)
const sending = ref(false)

const friendInput = ref('')
const friendFeedback = ref('')
const friendError = ref('')

const messageText = ref('')
const chatError = ref('')
const replyTarget = ref(null)
const showShareComposer = ref(false)
const shareTitle = ref('')
const shareUrl = ref('/home')

const inspectUser = ref(null)
const messageListRef = ref(null)

const QUICK_EMOJIS = ['❤️', '🔥', '🐰', '😂', '🌸', '👀']

const myUsername = computed(() => String(localUser.value?.username || user.value?.username || '').toLowerCase())
const isFriendsView = computed(() => activeView.value === 'friends')
const isDmView = computed(() => activeView.value.startsWith('dm:'))

const activeChannelMeta = computed(
  () => channels.value.find(c => c.id === activeView.value) || channels.value[0]
)

const totalPending = computed(() => incoming.value.length + outgoing.value.length)

const rightRailMembers = computed(() => {
  const seen = new Set()
  const list = []
  for (const u of [...friends.value, ...directory.value]) {
    if (u?.username && !seen.has(u.username)) {
      seen.add(u.username)
      list.push(u)
    }
  }
  return list.slice(0, 30)
})

function statusColor(statusId) {
  return (STATUS_OPTIONS.find(s => s.id === statusId) || STATUS_OPTIONS[0]).color
}

function statusLabel(statusId) {
  return (STATUS_OPTIONS.find(s => s.id === statusId) || STATUS_OPTIONS[0]).label
}

function resolveBannerStyle(prof) {
  if (prof?.bannerUrl) return `url("${prof.bannerUrl}") center / cover no-repeat`
  const preset = PRESET_BANNERS.find(b => b.id === prof?.bannerPreset) || PRESET_BANNERS[0]
  return preset.style
}

function badgesFor(prof) {
  const ids = Array.isArray(prof?.badges) ? prof.badges : []
  return ids.map(id => PROFILE_BADGES.find(b => b.id === id)).filter(Boolean)
}

function isFriend(username) {
  const clean = String(username || '').toLowerCase()
  return friends.value.some(f => f.username === clean)
}

function isOutgoing(username) {
  const clean = String(username || '').toLowerCase()
  return outgoing.value.some(f => f.username === clean)
}

function isIncoming(username) {
  const clean = String(username || '').toLowerCase()
  return incoming.value.some(f => f.username === clean)
}

function formatTime(ts) {
  if (!ts) return ''
  try {
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  } catch {
    return ''
  }
}

async function scrollToBottom(force = false) {
  await nextTick()
  const el = messageListRef.value
  if (!el) return
  const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 180
  if (force || nearBottom) {
    el.scrollTop = el.scrollHeight
  }
}

async function fetchFriends() {
  loadingFriends.value = true
  try {
    const res = await $fetch('/api/social/friends')
    friends.value = Array.isArray(res?.friends) ? res.friends : []
    incoming.value = Array.isArray(res?.incoming) ? res.incoming : []
    outgoing.value = Array.isArray(res?.outgoing) ? res.outgoing : []
    directory.value = Array.isArray(res?.directory) ? res.directory : []
  } catch {} finally {
    loadingFriends.value = false
  }
}

async function fetchMessages(roomId = activeView.value, forceScroll = false) {
  if (!roomId || roomId === 'friends') return
  loadingMessages.value = messages.value.length === 0
  try {
    const res = await $fetch(`/api/social/chat?room=${encodeURIComponent(roomId)}`)
    if (Array.isArray(res?.channels) && res.channels.length) {
      channels.value = res.channels
    }
    messages.value = Array.isArray(res?.messages) ? res.messages : []
    peerCard.value = res?.peerCard || null
    await scrollToBottom(forceScroll)
  } catch (err) {
    chatError.value = err?.data?.statusMessage || err?.message || 'Unable to load chat.'
  } finally {
    loadingMessages.value = false
  }
}

function selectView(viewId) {
  activeView.value = viewId
  chatError.value = ''
  replyTarget.value = null
  mobileSidebarOpen.value = false
  if (viewId === 'friends') {
    fetchFriends()
  } else {
    messages.value = []
    fetchMessages(viewId, true)
  }
}

function openDmWith(username) {
  if (!localLoggedIn.value) {
    openLoginModal('register')
    return
  }
  const clean = String(username || '').trim().toLowerCase()
  if (!clean || clean === myUsername.value) return
  inspectUser.value = null
  selectView(`dm:${clean}`)
}

async function doFriendAction(action, targetUsername) {
  if (!localLoggedIn.value) {
    openLoginModal('register')
    return
  }
  friendError.value = ''
  friendFeedback.value = ''
  try {
    const res = await $fetch('/api/social/friends', {
      method: 'POST',
      body: { action, username: targetUsername }
    })
    if (res?.friends) friends.value = res.friends
    if (res?.incoming) incoming.value = res.incoming
    if (res?.outgoing) outgoing.value = res.outgoing
    if (action === 'request') {
      friendFeedback.value = res?.message || `Friend request sent to @${targetUsername}!`
      friendInput.value = ''
    } else if (action === 'accept') {
      friendFeedback.value = `@${targetUsername} added to your friends list!`
    }
    await fetchFriends()
  } catch (err) {
    friendError.value = err?.data?.statusMessage || err?.message || 'Action failed.'
  }
}

async function sendFriendByInput() {
  const clean = friendInput.value.trim().replace(/^@/, '').toLowerCase()
  if (!clean) {
    friendError.value = 'Enter a Kuroto username (e.g. uriyu_fan).'
    return
  }
  await doFriendAction('request', clean)
}

async function sendMessage() {
  if (sending.value) return
  if (!localLoggedIn.value) {
    openLoginModal('register')
    return
  }
  const text = messageText.value.trim()
  const animeShare = showShareComposer.value && shareTitle.value.trim()
    ? { title: shareTitle.value.trim(), url: shareUrl.value.trim() || '/home' }
    : null
  if (!text && !animeShare) return

  sending.value = true
  chatError.value = ''
  try {
    const res = await $fetch('/api/social/chat', {
      method: 'POST',
      body: {
        action: 'send',
        room: activeView.value,
        text,
        replyTo: replyTarget.value,
        animeShare
      }
    })
    messageText.value = ''
    replyTarget.value = null
    showShareComposer.value = false
    shareTitle.value = ''
    if (Array.isArray(res?.messages)) {
      await fetchMessages(activeView.value, true)
    }
  } catch (err) {
    chatError.value = err?.data?.statusMessage || err?.message || 'Failed to send message.'
  } finally {
    sending.value = false
  }
}

async function toggleReaction(messageId, emoji) {
  if (!localLoggedIn.value) {
    openLoginModal('register')
    return
  }
  try {
    await $fetch('/api/social/chat', {
      method: 'POST',
      body: { action: 'react', room: activeView.value, messageId, emoji }
    })
    await fetchMessages(activeView.value, false)
  } catch {}
}

async function deleteMessage(messageId) {
  try {
    await $fetch('/api/social/chat', {
      method: 'POST',
      body: { action: 'delete', room: activeView.value, messageId }
    })
    await fetchMessages(activeView.value, false)
  } catch {}
}

let pollTimer = null
onMounted(async () => {
  await Promise.all([fetchFriends(), fetchMessages(activeView.value, true)])
  pollTimer = setInterval(() => {
    if (typeof document !== 'undefined' && document.hidden) return
    if (isFriendsView.value) fetchFriends()
    else fetchMessages(activeView.value, false)
  }, 4000)
})

onUnmounted(() => {
  if (pollTimer) clearInterval(pollTimer)
})

watch(localLoggedIn, (val) => {
  if (val) {
    fetchFriends()
    if (!isFriendsView.value) fetchMessages(activeView.value, false)
  }
})
</script>

<template>
  <div class="min-h-screen px-2 pt-20 pb-20 sm:px-4 lg:pb-6">
    <div class="mx-auto flex h-[calc(100vh-10rem)] max-w-[1440px] overflow-hidden rounded-3xl border border-white/[0.12] bg-[#09090d]/65 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_25px_70px_rgba(0,0,0,0.85)] backdrop-blur-2xl lg:h-[calc(100vh-6.5rem)]">
      <!-- Mobile Drawer Backdrop -->
      <div
        v-if="mobileSidebarOpen"
        class="fixed inset-0 z-30 bg-black/70 backdrop-blur-sm md:hidden"
        @click="mobileSidebarOpen = false"
      />

      <!-- LEFT RAIL: Discord Channels + Friends + Direct Messages -->
      <aside
        class="fixed inset-y-20 left-2 z-40 flex w-72 flex-col rounded-2xl border border-white/10 bg-[#0b0b10]/95 backdrop-blur-2xl transition-transform duration-300 md:static md:inset-auto md:flex md:w-64 md:rounded-none md:border-y-0 md:border-l-0 md:border-r md:border-white/[0.08] md:bg-black/25 lg:w-72"
        :class="mobileSidebarOpen ? 'translate-x-0' : '-translate-x-[120%] md:translate-x-0'"
      >
        <div class="border-b border-white/[0.08] p-3.5">
          <button
            type="button"
            class="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-bold transition-all"
            :class="isFriendsView
              ? 'bg-gradient-to-r from-red-600/30 to-red-500/10 text-white border border-red-500/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]'
              : 'text-zinc-300 hover:bg-white/[0.06] hover:text-white border border-transparent'"
            @click="selectView('friends')"
          >
            <span class="flex items-center gap-2.5">
              <span>👥</span>
              <span>Friends Hub</span>
            </span>
            <span
              v-if="incoming.length"
              class="rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-black text-white shadow-sm shadow-red-600/50"
            >
              {{ incoming.length }}
            </span>
          </button>
        </div>

        <div class="flex-1 overflow-y-auto px-2.5 py-3 space-y-5">
          <!-- Community Text Channels -->
          <div>
            <p class="mb-1.5 px-2.5 text-[10px] font-extrabold tracking-widest text-zinc-400 uppercase">
              Kuroto Channels
            </p>
            <div class="space-y-0.5">
              <button
                v-for="ch in channels"
                :key="ch.id"
                type="button"
                class="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium transition-all"
                :class="activeView === ch.id
                  ? 'bg-white/[0.1] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.15)] border border-white/15'
                  : 'text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-100 border border-transparent'"
                @click="selectView(ch.id)"
              >
                <span class="text-base font-bold text-red-400">#</span>
                <span class="truncate">{{ ch.slug }}</span>
              </button>
            </div>
          </div>

          <!-- Direct Messages (Friends) -->
          <div>
            <div class="mb-1.5 flex items-center justify-between px-2.5">
              <p class="text-[10px] font-extrabold tracking-widest text-zinc-400 uppercase">
                Direct Messages
              </p>
              <button
                type="button"
                class="text-xs font-bold text-red-400 hover:text-red-300"
                title="Add Friend"
                @click="selectView('friends'); friendSubTab = 'discover'"
              >
                + Add
              </button>
            </div>

            <div v-if="!friends.length" class="rounded-xl border border-dashed border-white/10 bg-white/[0.02] p-3 text-center text-xs text-zinc-500">
              No friends added yet. Open <button type="button" class="text-red-400 underline" @click="selectView('friends'); friendSubTab = 'discover'">Friends Hub</button> to connect!
            </div>

            <div v-else class="space-y-1">
              <button
                v-for="f in friends"
                :key="f.username"
                type="button"
                class="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-all"
                :class="activeView === `dm:${f.username}` || (isDmView && peerCard?.username === f.username)
                  ? 'bg-white/[0.1] text-white border border-white/15'
                  : 'text-zinc-300 hover:bg-white/[0.05] border border-transparent'"
                @click="openDmWith(f.username)"
              >
                <AvatarWithDecoration
                  :src="f.avatar"
                  :decoration="f.profile?.avatarDecoration || 'bunny-ears'"
                  :status="f.profile?.status || 'online'"
                  size-class="size-8"
                />
                <div class="min-w-0 flex-1">
                  <p class="truncate text-xs font-bold">{{ f.name || f.username }}</p>
                  <p class="truncate text-[10px] text-zinc-400">
                    {{ f.profile?.customStatusEmoji }} {{ f.profile?.customStatusText || statusLabel(f.profile?.status) }}
                  </p>
                </div>
              </button>
            </div>
          </div>
        </div>

        <!-- Discord-style Bottom Self User Bar -->
        <div class="border-t border-white/[0.08] bg-black/45 p-3 backdrop-blur-xl">
          <div class="flex items-center gap-2.5">
            <AvatarWithDecoration
              :src="effectiveAvatar"
              :decoration="profile.avatarDecoration"
              :status="profile.status"
              size-class="size-9"
            />
            <div class="min-w-0 flex-1">
              <p class="truncate text-xs font-bold text-white">{{ effectiveName }}</p>
              <p class="truncate text-[10px] text-zinc-400">
                {{ localLoggedIn ? `@${myUsername} • ${currentStatusMeta.label}` : 'Guest • Sign in to chat' }}
              </p>
            </div>
            <NuxtLink
              to="/profile"
              class="rounded-lg border border-white/10 bg-white/[0.06] px-2.5 py-1.5 text-[11px] font-bold text-zinc-200 hover:border-red-500/40 hover:text-white"
              title="Customize Discord Profile"
            >
              🎨
            </NuxtLink>
          </div>
        </div>
      </aside>

      <!-- CENTER PANE -->
      <main class="flex min-w-0 flex-1 flex-col bg-black/15">
        <!-- HEADER -->
        <header class="flex items-center justify-between gap-3 border-b border-white/[0.08] bg-white/[0.02] px-4 py-3 backdrop-blur-xl">
          <div class="flex min-w-0 items-center gap-3">
            <button
              type="button"
              class="rounded-xl border border-white/15 bg-white/[0.06] px-2.5 py-1.5 text-xs font-bold text-white md:hidden"
              @click="mobileSidebarOpen = !mobileSidebarOpen"
            >
              ☰
            </button>

            <template v-if="isFriendsView">
              <span class="text-xl">👥</span>
              <div>
                <h1 class="text-sm font-extrabold text-white sm:text-base">Friends & Community</h1>
                <p class="text-[11px] text-zinc-400">Add friends by username, accept requests, and jump into DMs</p>
              </div>
            </template>

            <template v-else-if="isDmView && peerCard">
              <AvatarWithDecoration
                :src="peerCard.avatar"
                :decoration="peerCard.profile?.avatarDecoration"
                :status="peerCard.profile?.status"
                size-class="size-8"
              />
              <div class="min-w-0 cursor-pointer" @click="inspectUser = peerCard">
                <h1 class="truncate text-sm font-extrabold text-white sm:text-base">{{ peerCard.name || peerCard.username }}</h1>
                <p class="truncate text-[11px] text-zinc-400">
                  @{{ peerCard.username }} • {{ peerCard.profile?.customStatusEmoji }} {{ peerCard.profile?.customStatusText || statusLabel(peerCard.profile?.status) }}
                </p>
              </div>
            </template>

            <template v-else>
              <span class="text-xl font-black text-red-500">#</span>
              <div class="min-w-0">
                <h1 class="truncate text-sm font-extrabold text-white sm:text-base">{{ activeChannelMeta.slug }}</h1>
                <p class="truncate text-[11px] text-zinc-400">{{ activeChannelMeta.topic }}</p>
              </div>
            </template>
          </div>

          <div class="flex items-center gap-2">
            <button
              v-if="!localLoggedIn"
              type="button"
              class="rounded-xl bg-gradient-to-r from-red-600 to-rose-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-lg shadow-red-600/30 hover:brightness-110"
              @click="openLoginModal('register')"
            >
              Sign In / Join Free
            </button>
            <NuxtLink
              to="/profile"
              class="hidden rounded-xl border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-bold text-zinc-200 hover:border-red-500/40 hover:text-white sm:inline-flex"
            >
              Edit Profile Card
            </NuxtLink>
          </div>
        </header>

        <!-- VIEW A: FRIENDS HUB -->
        <div v-if="isFriendsView" class="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          <!-- Add Friend Box -->
          <div class="rounded-2xl border border-white/[0.12] bg-white/[0.04] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl sm:p-5">
            <h2 class="text-sm font-extrabold uppercase tracking-wider text-white">Add Friend on Kuroto</h2>
            <p class="mt-1 text-xs text-zinc-400">Enter your friend's exact Kuroto username to send a friend request.</p>
            <form class="mt-3 flex flex-col gap-2 sm:flex-row" @submit.prevent="sendFriendByInput">
              <input
                v-model="friendInput"
                type="text"
                placeholder="Enter Kuroto username (e.g. uriyu_fan)"
                class="flex-1 rounded-xl border border-white/15 bg-black/50 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-red-500"
              />
              <button
                type="submit"
                class="rounded-xl bg-gradient-to-r from-red-600 to-rose-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-lg shadow-red-600/30 hover:brightness-110"
              >
                Send Friend Request
              </button>
            </form>
            <p v-if="friendFeedback" class="mt-2 text-xs font-semibold text-emerald-400">{{ friendFeedback }}</p>
            <p v-if="friendError" class="mt-2 text-xs font-semibold text-red-400">{{ friendError }}</p>
          </div>

          <!-- Friends Sub-tabs -->
          <div class="flex flex-wrap gap-2">
            <button
              type="button"
              class="rounded-xl px-3.5 py-2 text-xs font-bold transition-all"
              :class="friendSubTab === 'all' ? 'bg-red-600 text-white shadow-md shadow-red-600/30' : 'border border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08]'"
              @click="friendSubTab = 'all'"
            >
              All Friends ({{ friends.length }})
            </button>
            <button
              type="button"
              class="rounded-xl px-3.5 py-2 text-xs font-bold transition-all"
              :class="friendSubTab === 'pending' ? 'bg-red-600 text-white shadow-md shadow-red-600/30' : 'border border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08]'"
              @click="friendSubTab = 'pending'"
            >
              Pending ({{ totalPending }})
            </button>
            <button
              type="button"
              class="rounded-xl px-3.5 py-2 text-xs font-bold transition-all"
              :class="friendSubTab === 'discover' ? 'bg-red-600 text-white shadow-md shadow-red-600/30' : 'border border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08]'"
              @click="friendSubTab = 'discover'"
            >
              Discover Watchers ({{ directory.length }})
            </button>
          </div>

          <!-- ALL FRIENDS -->
          <div v-if="friendSubTab === 'all'" class="space-y-2.5">
            <div v-if="!friends.length" class="rounded-2xl border border-white/10 bg-white/[0.02] p-8 text-center text-sm text-zinc-400">
              No friends yet! Check <button type="button" class="text-red-400 font-bold underline" @click="friendSubTab = 'discover'">Discover Watchers</button> or enter a username above.
            </div>
            <div
              v-for="f in friends"
              :key="f.username"
              class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 backdrop-blur-xl transition-all hover:border-red-500/40"
            >
              <div class="flex min-w-0 items-center gap-3 cursor-pointer" @click="inspectUser = f">
                <AvatarWithDecoration
                  :src="f.avatar"
                  :decoration="f.profile?.avatarDecoration"
                  :status="f.profile?.status"
                  size-class="size-11"
                />
                <div class="min-w-0">
                  <p class="truncate text-sm font-extrabold text-white">{{ f.name || f.username }}</p>
                  <p class="truncate text-xs text-zinc-400">@{{ f.username }} • {{ f.profile?.customStatusEmoji }} {{ f.profile?.customStatusText || statusLabel(f.profile?.status) }}</p>
                </div>
              </div>
              <div class="flex items-center gap-2">
                <button type="button" class="rounded-xl bg-white/[0.08] px-3 py-1.5 text-xs font-bold text-white hover:bg-red-600 transition-all" @click="openDmWith(f.username)">💬 Message</button>
                <button type="button" class="rounded-xl border border-white/10 px-3 py-1.5 text-xs font-bold text-zinc-300 hover:bg-white/10" @click="inspectUser = f">Profile</button>
                <button type="button" class="rounded-xl border border-red-500/30 px-2.5 py-1.5 text-xs font-bold text-red-400 hover:bg-red-500/20" @click="doFriendAction('remove', f.username)">✕</button>
              </div>
            </div>
          </div>

          <!-- PENDING REQUESTS -->
          <div v-if="friendSubTab === 'pending'" class="space-y-4">
            <div v-if="!totalPending" class="rounded-2xl border border-white/10 bg-white/[0.02] p-8 text-center text-sm text-zinc-400">
              No pending friend requests right now.
            </div>
            <div v-if="incoming.length" class="space-y-2">
              <p class="text-xs font-extrabold uppercase tracking-wider text-emerald-400">Incoming Requests</p>
              <div
                v-for="req in incoming"
                :key="req.username"
                class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3.5"
              >
                <div class="flex items-center gap-3 cursor-pointer" @click="inspectUser = req">
                  <AvatarWithDecoration :src="req.avatar" :decoration="req.profile?.avatarDecoration" :status="req.profile?.status" size-class="size-10" />
                  <div>
                    <p class="text-sm font-bold text-white">{{ req.name || req.username }}</p>
                    <p class="text-xs text-zinc-300">@{{ req.username }} wants to be friends</p>
                  </div>
                </div>
                <div class="flex gap-2">
                  <button type="button" class="rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-500" @click="doFriendAction('accept', req.username)">Accept</button>
                  <button type="button" class="rounded-xl border border-white/15 bg-black/40 px-3.5 py-1.5 text-xs font-bold text-zinc-300 hover:bg-white/10" @click="doFriendAction('decline', req.username)">Decline</button>
                </div>
              </div>
            </div>
            <div v-if="outgoing.length" class="space-y-2">
              <p class="text-xs font-extrabold uppercase tracking-wider text-zinc-400">Sent Requests</p>
              <div
                v-for="req in outgoing"
                :key="req.username"
                class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5"
              >
                <div class="flex items-center gap-3">
                  <AvatarWithDecoration :src="req.avatar" :decoration="req.profile?.avatarDecoration" :status="req.profile?.status" size-class="size-10" />
                  <div>
                    <p class="text-sm font-bold text-white">{{ req.name || req.username }}</p>
                    <p class="text-xs text-zinc-400">@{{ req.username }} • Waiting for acceptance</p>
                  </div>
                </div>
                <button type="button" class="rounded-xl border border-white/15 bg-black/40 px-3.5 py-1.5 text-xs font-bold text-zinc-300 hover:bg-red-600/20 hover:text-red-300" @click="doFriendAction('cancel', req.username)">Cancel</button>
              </div>
            </div>
          </div>

          <!-- DISCOVER KUROTO USERS -->
          <div v-if="friendSubTab === 'discover'" class="grid gap-3 sm:grid-cols-2">
            <div v-if="!directory.length" class="col-span-full rounded-2xl border border-white/10 bg-white/[0.02] p-8 text-center text-sm text-zinc-400">
              Other registered watchers appear here as soon as they sign in or customize their profile!
            </div>
            <div
              v-for="u in directory"
              :key="u.username"
              class="flex flex-col justify-between gap-3 rounded-2xl border border-white/[0.12] bg-white/[0.04] p-4 backdrop-blur-xl transition-all hover:border-red-500/40"
            >
              <div class="flex items-start gap-3 cursor-pointer" @click="inspectUser = u">
                <AvatarWithDecoration
                  :src="u.avatar"
                  :decoration="u.profile?.avatarDecoration"
                  :status="u.profile?.status"
                  size-class="size-12"
                />
                <div class="min-w-0 flex-1">
                  <div class="flex items-center gap-1.5">
                    <p class="truncate text-sm font-extrabold text-white">{{ u.name || u.username }}</p>
                    <span v-if="u.role === 'creator'" class="rounded bg-amber-500/20 px-1.5 py-0.5 text-[9px] font-bold text-amber-300">👑 Creator</span>
                    <span v-else-if="u.role === 'dev'" class="rounded bg-cyan-500/20 px-1.5 py-0.5 text-[9px] font-bold text-cyan-300">💻 Dev</span>
                  </div>
                  <p class="truncate text-xs text-zinc-400">@{{ u.username }}</p>
                  <p v-if="u.profile?.bio" class="mt-1 line-clamp-2 text-xs text-zinc-300">{{ u.profile.bio }}</p>
                </div>
              </div>
              <div class="flex items-center gap-2">
                <button
                  v-if="isFriend(u.username)"
                  type="button"
                  class="flex-1 rounded-xl bg-white/[0.1] py-2 text-xs font-bold text-white hover:bg-red-600"
                  @click="openDmWith(u.username)"
                >
                  💬 Message Friend
                </button>
                <button
                  v-else-if="isOutgoing(u.username)"
                  type="button"
                  class="flex-1 rounded-xl border border-white/15 py-2 text-xs font-bold text-zinc-400"
                  disabled
                >
                  ✓ Request Sent
                </button>
                <button
                  v-else-if="isIncoming(u.username)"
                  type="button"
                  class="flex-1 rounded-xl bg-emerald-600 py-2 text-xs font-bold text-white hover:bg-emerald-500"
                  @click="doFriendAction('accept', u.username)"
                >
                  Accept Friend
                </button>
                <button
                  v-else
                  type="button"
                  class="flex-1 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 py-2 text-xs font-bold text-white shadow-md shadow-red-600/25 hover:brightness-110"
                  @click="doFriendAction('request', u.username)"
                >
                  + Add Friend
                </button>
                <button
                  type="button"
                  class="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs font-bold text-zinc-200 hover:bg-white/10"
                  @click="inspectUser = u"
                >
                  Card
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- VIEW B: CHAT ROOM -->
        <template v-else>
          <div ref="messageListRef" class="flex-1 overflow-y-auto px-4 py-4 space-y-3 sm:px-6">
            <div v-if="loadingMessages" class="py-12 text-center text-sm text-zinc-400">Loading messages...</div>

            <div v-else-if="!messages.length" class="flex flex-col items-center justify-center py-16 text-center">
              <div class="mb-3 flex size-14 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.06] text-2xl shadow-lg">💬</div>
              <p class="text-base font-extrabold text-white">Start the conversation!</p>
              <p class="mt-1 max-w-sm text-xs text-zinc-400">Be the first to say hi, share an episode, or react with emojis.</p>
            </div>

            <div
              v-for="msg in messages"
              :key="msg.id"
              class="group relative flex items-start gap-3 rounded-2xl px-3 py-2 transition-all hover:bg-white/[0.04]"
            >
              <button type="button" class="shrink-0 mt-0.5" @click="inspectUser = msg.authorCard">
                <AvatarWithDecoration
                  :src="msg.authorAvatar"
                  :decoration="msg.authorDecoration"
                  :status="msg.authorCard?.profile?.status || 'online'"
                  size-class="size-10"
                />
              </button>

              <div class="min-w-0 flex-1">
                <!-- Reply reference -->
                <div v-if="msg.replyTo" class="mb-1 flex items-center gap-1.5 text-[11px] text-zinc-400">
                  <span class="text-red-400">↳</span>
                  <span class="font-bold text-zinc-300">@{{ msg.replyTo.authorName }}</span>
                  <span class="truncate opacity-80">{{ msg.replyTo.text }}</span>
                </div>

                <!-- Author header -->
                <div class="flex flex-wrap items-baseline gap-2">
                  <button
                    type="button"
                    class="text-sm font-extrabold hover:underline"
                    :class="msg.authorRole === 'creator' ? 'text-amber-300' : msg.authorRole === 'dev' ? 'text-cyan-300' : 'text-white'"
                    @click="inspectUser = msg.authorCard"
                  >
                    {{ msg.authorName || msg.author }}
                  </button>
                  <span v-if="msg.authorRole === 'creator'" class="rounded bg-amber-500/20 px-1.5 py-0.5 text-[9px] font-bold text-amber-300">👑 CREATOR</span>
                  <span v-else-if="msg.authorRole === 'dev'" class="rounded bg-cyan-500/20 px-1.5 py-0.5 text-[9px] font-bold text-cyan-300">💻 DEV</span>
                  <span class="text-[10px] text-zinc-500">{{ formatTime(msg.createdAt) }}</span>
                </div>

                <!-- Text -->
                <p v-if="msg.text" class="mt-0.5 whitespace-pre-wrap break-words text-sm leading-relaxed text-zinc-100">
                  {{ msg.text }}
                </p>

                <!-- Shared Anime Card -->
                <NuxtLink
                  v-if="msg.animeShare"
                  :to="msg.animeShare.url || '/home'"
                  class="mt-2 inline-flex items-center gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2 text-xs font-bold text-white hover:bg-red-500/20 transition-all"
                >
                  <span>🎬</span>
                  <span>{{ msg.animeShare.title }}</span>
                  <span class="text-red-300">Open →</span>
                </NuxtLink>

                <!-- Reactions -->
                <div v-if="msg.reactions && Object.keys(msg.reactions).length" class="mt-2 flex flex-wrap gap-1.5">
                  <button
                    v-for="(users, emoji) in msg.reactions"
                    :key="emoji"
                    type="button"
                    class="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs transition-all"
                    :class="users.includes(myUsername)
                      ? 'border-red-500/60 bg-red-500/20 text-white'
                      : 'border-white/15 bg-white/[0.05] text-zinc-300 hover:bg-white/10'"
                    @click="toggleReaction(msg.id, emoji)"
                  >
                    <span>{{ emoji }}</span>
                    <span class="text-[10px] font-bold">{{ users.length }}</span>
                  </button>
                </div>
              </div>

              <!-- Hover Action Bar -->
              <div class="hidden items-center gap-1 rounded-xl border border-white/15 bg-[#0e0e14]/95 p-1 shadow-xl backdrop-blur-xl group-hover:flex">
                <button
                  v-for="em in QUICK_EMOJIS.slice(0, 4)"
                  :key="em"
                  type="button"
                  class="rounded-lg px-1.5 py-1 text-xs hover:bg-white/10"
                  @click="toggleReaction(msg.id, em)"
                >
                  {{ em }}
                </button>
                <button
                  type="button"
                  class="rounded-lg px-2 py-1 text-[11px] font-bold text-zinc-300 hover:bg-white/10 hover:text-white"
                  @click="replyTarget = { id: msg.id, authorName: msg.authorName || msg.author, text: msg.text || 'Shared anime' }"
                >
                  Reply
                </button>
                <button
                  v-if="msg.author === myUsername"
                  type="button"
                  class="rounded-lg px-2 py-1 text-[11px] font-bold text-red-400 hover:bg-red-500/20"
                  @click="deleteMessage(msg.id)"
                >
                  ✕
                </button>
              </div>
            </div>
          </div>

          <!-- COMPOSER -->
          <div class="border-t border-white/[0.08] bg-black/30 p-3 backdrop-blur-xl sm:p-4">
            <p v-if="chatError" class="mb-2 text-xs font-semibold text-red-400">{{ chatError }}</p>

            <div v-if="replyTarget" class="mb-2 flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs text-zinc-300">
              <span>Replying to <strong class="text-white">@{{ replyTarget.authorName }}</strong>: {{ replyTarget.text }}</span>
              <button type="button" class="text-zinc-400 hover:text-white" @click="replyTarget = null">✕</button>
            </div>

            <div v-if="showShareComposer" class="mb-2 grid gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-2.5 sm:grid-cols-2">
              <input v-model="shareTitle" type="text" placeholder="Anime title (e.g. Bleach: TYBW Ep 1)" class="rounded-lg border border-white/15 bg-black/50 px-3 py-1.5 text-xs text-white" />
              <input v-model="shareUrl" type="text" placeholder="Link path (e.g. /home or /anime/123/1)" class="rounded-lg border border-white/15 bg-black/50 px-3 py-1.5 text-xs text-white" />
            </div>

            <div v-if="!localLoggedIn" class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3">
              <p class="text-xs font-medium text-zinc-200">Create a free Kuroto account (just username & password) to chat and add friends!</p>
              <button
                type="button"
                class="rounded-xl bg-gradient-to-r from-red-600 to-rose-600 px-4 py-2 text-xs font-extrabold text-white shadow-lg shadow-red-600/30"
                @click="openLoginModal('register')"
              >
                Sign In / Create Account
              </button>
            </div>

            <form v-else class="flex items-center gap-2" @submit.prevent="sendMessage">
              <button
                type="button"
                class="shrink-0 rounded-xl border border-white/15 bg-white/[0.06] px-3 py-2.5 text-xs font-bold text-zinc-200 hover:border-red-500/40 hover:text-white"
                title="Share Anime Link"
                @click="showShareComposer = !showShareComposer"
              >
                🎬
              </button>
              <input
                v-model="messageText"
                type="text"
                maxlength="1000"
                :placeholder="isDmView && peerCard ? `Message @${peerCard.username}` : `Message #${activeChannelMeta.slug}`"
                class="min-w-0 flex-1 rounded-xl border border-white/15 bg-black/50 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-red-500"
              />
              <button
                type="submit"
                :disabled="sending"
                class="shrink-0 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-lg shadow-red-600/30 hover:brightness-110 disabled:opacity-50"
              >
                {{ sending ? '...' : 'Send' }}
              </button>
            </form>
          </div>
        </template>
      </main>

      <!-- RIGHT RAIL: Active Watchers & Friends (Desktop XL) -->
      <aside class="hidden w-64 flex-col border-l border-white/[0.08] bg-black/25 xl:flex">
        <div class="border-b border-white/[0.08] p-3.5">
          <p class="text-[11px] font-extrabold uppercase tracking-widest text-zinc-400">
            Active Watchers — {{ rightRailMembers.length }}
          </p>
        </div>
        <div class="flex-1 overflow-y-auto p-2.5 space-y-1">
          <button
            v-for="m in rightRailMembers"
            :key="m.username"
            type="button"
            class="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-all hover:bg-white/[0.06]"
            @click="inspectUser = m"
          >
            <AvatarWithDecoration
              :src="m.avatar"
              :decoration="m.profile?.avatarDecoration"
              :status="m.profile?.status"
              size-class="size-8"
            />
            <div class="min-w-0 flex-1">
              <p
                class="truncate text-xs font-bold"
                :class="m.role === 'creator' ? 'text-amber-300' : m.role === 'dev' ? 'text-cyan-300' : 'text-zinc-200'"
              >
                {{ m.name || m.username }}
              </p>
              <p class="truncate text-[10px] text-zinc-400">
                {{ m.profile?.customStatusEmoji }} {{ m.profile?.customStatusText || statusLabel(m.profile?.status) }}
              </p>
            </div>
          </button>
        </div>
      </aside>
    </div>

    <!-- DISCORD PROFILE POPOUT MODAL -->
    <div
      v-if="inspectUser"
      class="fixed inset-0 z-[10000] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      @click.self="inspectUser = null"
    >
      <div class="w-full max-w-sm overflow-hidden rounded-3xl border border-white/20 bg-[#0b0b10]/95 shadow-2xl shadow-black/90 backdrop-blur-2xl">
        <div class="relative h-24" :style="{ background: resolveBannerStyle(inspectUser.profile) }">
          <button
            type="button"
            class="absolute right-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-bold text-white hover:bg-black"
            @click="inspectUser = null"
          >
            ✕
          </button>
        </div>
        <div class="px-5 pb-5">
          <div class="-mt-10 mb-3 flex items-end justify-between">
            <div class="rounded-full bg-[#0b0b10] p-1">
              <AvatarWithDecoration
                :src="inspectUser.avatar"
                :decoration="inspectUser.profile?.avatarDecoration || 'bunny-ears'"
                :status="inspectUser.profile?.status || 'online'"
                size-class="size-16"
              />
            </div>
            <div class="flex flex-wrap gap-1.5">
              <span
                v-for="b in badgesFor(inspectUser.profile)"
                :key="b.id"
                class="rounded-lg border border-white/10 bg-black/60 px-2 py-0.5 text-[11px] font-bold"
                :style="{ color: b.color }"
                :title="b.label"
              >
                {{ b.icon }}
              </span>
            </div>
          </div>

          <div class="flex items-center gap-2">
            <h3 class="text-lg font-extrabold text-white">{{ inspectUser.name || inspectUser.username }}</h3>
            <span v-if="inspectUser.role === 'creator'" class="rounded-md bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">👑 Creator</span>
            <span v-else-if="inspectUser.role === 'dev'" class="rounded-md bg-cyan-500/20 px-2 py-0.5 text-[10px] font-bold text-cyan-300">💻 Dev</span>
          </div>
          <p class="text-xs text-zinc-400">@{{ inspectUser.username }}</p>

          <p v-if="inspectUser.profile?.customStatusText" class="mt-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-zinc-200">
            {{ inspectUser.profile.customStatusEmoji }} {{ inspectUser.profile.customStatusText }}
          </p>

          <p v-if="inspectUser.profile?.bio" class="mt-3 text-xs leading-relaxed text-zinc-300">
            {{ inspectUser.profile.bio }}
          </p>

          <div v-if="inspectUser.profile?.favoriteGenres?.length" class="mt-3 flex flex-wrap gap-1.5">
            <span
              v-for="g in inspectUser.profile.favoriteGenres"
              :key="g"
              class="rounded-full border border-red-500/30 bg-red-500/10 px-2.5 py-0.5 text-[10px] font-bold text-red-200"
            >
              {{ g }}
            </span>
          </div>

          <div v-if="inspectUser.username !== myUsername" class="mt-4 flex gap-2">
            <button
              type="button"
              class="flex-1 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 py-2.5 text-xs font-extrabold text-white shadow-lg shadow-red-600/30"
              @click="openDmWith(inspectUser.username)"
            >
              💬 Send DM
            </button>
            <button
              v-if="!isFriend(inspectUser.username) && !isOutgoing(inspectUser.username)"
              type="button"
              class="flex-1 rounded-xl border border-white/15 bg-white/[0.06] py-2.5 text-xs font-bold text-white hover:bg-white/15"
              @click="doFriendAction('request', inspectUser.username)"
            >
              + Add Friend
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
