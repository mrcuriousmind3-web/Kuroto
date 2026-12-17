import crypto from 'node:crypto'
import {
  hashKey,
  normalizeUsername,
  readAccount,
  readDirectoryUsers,
  readStoreRecord,
  toPublicUser,
  writeStoreRecord
} from './accountStore'

export const COMMUNITY_CHANNELS = [
  { id: 'channel:general', slug: 'general-lounge', name: 'General Lounge', topic: 'Hang out, talk anime, and make friends on Kuroto' },
  { id: 'channel:spoilers', slug: 'episode-spoilers', name: 'Episode Spoilers', topic: 'Discuss seasonal episodes & cliffhangers' },
  { id: 'channel:recs', slug: 'recommendations', name: 'Recommendations', topic: 'Share peak anime & hidden gems' },
  { id: 'channel:manga', slug: 'manga-club', name: 'Manga Club', topic: 'Chapters, manhwa, and light novels' },
  { id: 'channel:watchparty', slug: 'watch-party', name: 'Watch Party', topic: 'Drop episode links & watch together' }
]

const VALID_CHANNEL_IDS = new Set(COMMUNITY_CHANNELS.map(c => c.id))
export const ALLOWED_REACTIONS = ['❤️', '🔥', '🐰', '😂', '🌸', '👀']

export async function readFriendsState(username, event = null) {
  const clean = normalizeUsername(username)
  const key = hashKey(clean)
  const rec = await readStoreRecord(
    'soc',
    'kuroto-social',
    key,
    (obj) => Boolean(obj && typeof obj === 'object' && Array.isArray(obj.friends)),
    event
  )
  return rec || {
    username: clean,
    friends: [],
    incomingRequests: [],
    outgoingRequests: [],
    updatedAt: 0
  }
}

export async function writeFriendsState(username, state, event = null) {
  const clean = normalizeUsername(username)
  const key = hashKey(clean)
  const uniq = (arr) => [...new Set((arr || []).map(normalizeUsername).filter(u => u && u !== clean))].slice(0, 200)
  const payload = {
    username: clean,
    friends: uniq(state.friends),
    incomingRequests: uniq(state.incomingRequests),
    outgoingRequests: uniq(state.outgoingRequests),
    updatedAt: Date.now()
  }
  return await writeStoreRecord('soc', 'kuroto-social', key, payload, event)
}

export async function buildUserCardMap(usernames = [], event = null) {
  const dirUsers = await readDirectoryUsers(event)
  const map = new Map()
  for (const u of dirUsers) {
    if (u?.username) map.set(u.username, u)
  }
  const missing = [...new Set(usernames.map(normalizeUsername).filter(u => u && !map.has(u)))].slice(0, 30)
  await Promise.all(missing.map(async (u) => {
    const acct = await readAccount(u, event)
    if (acct) {
      const pub = toPublicUser(acct)
      map.set(u, {
        username: pub.username,
        name: pub.name,
        role: pub.role,
        devTitle: pub.devTitle || '',
        avatar: pub.avatar?.large || '/avatar-fallback.svg',
        profile: pub.profile || {}
      })
    }
  }))
  return map
}

export function cardOrFallback(username, cardMap) {
  const clean = normalizeUsername(username)
  return cardMap.get(clean) || {
    username: clean,
    name: clean,
    role: 'member',
    devTitle: '',
    avatar: '/avatar-fallback.svg',
    profile: {
      displayName: clean,
      status: 'online',
      avatarDecoration: 'bunny-ears',
      bannerPreset: 'crimson-eclipse',
      themeColors: { primary: '#dc2626', accent: '#18181b' },
      badges: ['kuroto-bunny']
    }
  }
}

export function resolveRoomId(rawRoom, viewerUsername = null) {
  const raw = String(rawRoom || 'channel:general').trim().toLowerCase()
  if (VALID_CHANNEL_IDS.has(raw)) {
    return { ok: true, roomId: raw, isDm: false, peer: null }
  }
  if (/^anime:[0-9]{1,10}(:[0-9]{1,5})?$/.test(raw)) {
    return { ok: true, roomId: raw, isDm: false, peer: null }
  }
  if (raw.startsWith('dm:')) {
    if (!viewerUsername) {
      return { ok: false, error: 'Sign in with your Kuroto account to open Direct Messages.' }
    }
    const viewer = normalizeUsername(viewerUsername)
    const parts = raw.slice(3).split(':').map(normalizeUsername).filter(Boolean)
    if (parts.length === 1) {
      const peer = parts[0]
      if (!peer || peer === viewer) return { ok: false, error: 'Invalid DM recipient.' }
      const pair = [viewer, peer].sort()
      return { ok: true, roomId: `dm:${pair[0]}:${pair[1]}`, isDm: true, peer }
    }
    if (parts.length === 2 && parts.includes(viewer)) {
      const pair = [...parts].sort()
      const peer = pair[0] === viewer ? pair[1] : pair[0]
      return { ok: true, roomId: `dm:${pair[0]}:${pair[1]}`, isDm: true, peer }
    }
    return { ok: false, error: 'Access denied to this Direct Message thread.' }
  }
  return { ok: true, roomId: 'channel:general', isDm: false, peer: null }
}

function defaultWelcomeMessages(roomId) {
  if (roomId !== 'channel:general') return []
  return [
    {
      id: 'welcome-kuroto-1',
      roomId: 'channel:general',
      author: 'kuroto',
      authorName: 'Kuroto',
      authorAvatar: '/avatar-fallback.svg',
      authorRole: 'creator',
      authorDecoration: 'creator-bunny-empress',
      text: 'Welcome to Kuroto Lounge! Add friends by username, customize your free Discord profile card, and drop anime recs below.',
      replyTo: null,
      animeShare: null,
      reactions: { '🔥': ['kuroto'], '🐰': ['kuroto'] },
      createdAt: 1734000000000
    }
  ]
}

export async function readChatMessages(roomId, event = null) {
  const key = hashKey(roomId)
  const rec = await readStoreRecord(
    'chat',
    'kuroto-chat',
    key,
    (obj) => Boolean(obj && Array.isArray(obj.messages)),
    event
  )
  if (!rec) return defaultWelcomeMessages(roomId)
  return rec.messages
}

export async function appendChatMessage(roomId, messageObj, event = null) {
  const existing = await readChatMessages(roomId, event)
  const cleanList = existing.filter(m => m && m.id && !String(m.id).startsWith('welcome-'))
  const next = [...cleanList, messageObj].slice(-120)
  const key = hashKey(roomId)
  await writeStoreRecord('chat', 'kuroto-chat', key, { roomId, messages: next, updatedAt: Date.now() }, event)
  return next
}

export async function saveChatMessages(roomId, messages, event = null) {
  const key = hashKey(roomId)
  const next = (messages || []).slice(-120)
  await writeStoreRecord('chat', 'kuroto-chat', key, { roomId, messages: next, updatedAt: Date.now() }, event)
  return next
}

export function createMessageId() {
  return `m_${Date.now().toString(36)}_${crypto.randomBytes(4).toString('hex')}`
}
