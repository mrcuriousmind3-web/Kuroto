import crypto from 'node:crypto'

const CACHE_TTL_SEC = 60 * 60 * 24 * 30 // 30 days (sessions & ephemeral cache only)
const COOKIE_NAME = 'kuroto_session'
const BLOB_SUSPEND_BACKOFF_MS = 10 * 60 * 1000 // 10 min

let blobSuspendedUntil = 0

function isPermanentPrefix(prefix) {
  return prefix === 'acct' || prefix === 'grant' || prefix === 'dir'
}

export function isBlobStoreSuspended() {
  return Date.now() < blobSuspendedUntil
}

function getRemoteKvConfig() {
  const rawUrl = String(process.env.KUROTO_KV_URL || '').trim()
  const secret = String(process.env.KUROTO_KV_SECRET || '').trim()
  if (!rawUrl || !secret) return null
  return {
    url: rawUrl.replace(/\/+$/, ''),
    secret
  }
}

export function isRemoteKvConfigured() {
  return Boolean(getRemoteKvConfig())
}

async function remoteKvGet(cacheKey) {
  const cfg = getRemoteKvConfig()
  if (!cfg) return null
  try {
    const res = await fetch(`${cfg.url}/kv?key=${encodeURIComponent(cacheKey)}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${cfg.secret}`
      }
    })
    if (res.status === 404) return null
    if (!res.ok) {
      console.warn(`[accountStore] remote KV get returned ${res.status} for ${cacheKey}`)
      return null
    }
    return await res.json()
  } catch (err) {
    console.warn('[accountStore] remote KV get failed:', err?.message || err)
    return null
  }
}

async function remoteKvPut(cacheKey, payload, ttlSec = 0) {
  const cfg = getRemoteKvConfig()
  if (!cfg) return false
  try {
    const ttlQuery = ttlSec >= 60 ? `&ttl=${encodeURIComponent(String(ttlSec))}` : ''
    const res = await fetch(
      `${cfg.url}/kv?key=${encodeURIComponent(cacheKey)}${ttlQuery}`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${cfg.secret}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      }
    )
    if (!res.ok) {
      console.warn(`[accountStore] remote KV put returned ${res.status} for ${cacheKey}`)
      return false
    }
    return true
  } catch (err) {
    console.warn('[accountStore] remote KV put failed:', err?.message || err)
    return false
  }
}

export const CREATOR_ONLY_DECORATIONS = new Set(['creator-mythic-aura', 'creator-bunny-empress'])
export const DEV_DECORATIONS = new Set(['dev-binary-ring', 'dev-neon-oni'])

export const CREATOR_ONLY_EFFECTS = new Set(['creator-domain-expansion', 'creator-nebula-prism'])
export const DEV_EFFECTS = new Set(['dev-code-rain', 'dev-overclock'])

export const CREATOR_ONLY_NAMEPLATES = new Set(['creator-royal'])
export const DEV_NAMEPLATES = new Set(['dev-hologram'])

export const CREATOR_ONLY_BADGES = new Set(['kuroto-creator', 'perk-granter'])
export const DEV_BADGES = new Set(['kuroto-dev', 'early-architect', 'uryu-ishida-glazer'])

export function normalizeUsername(raw) {
  return String(raw || '').trim().toLowerCase()
}

export function getEffectiveRole(account) {
  const role = String(account?.role || 'member').toLowerCase()
  if (role === 'creator' || role === 'dev') return role
  return 'member'
}

export function hasRoleAccess(userRole, requiredRole = 'member') {
  if (requiredRole === 'creator') return userRole === 'creator'
  if (requiredRole === 'dev') return userRole === 'creator' || userRole === 'dev'
  return true
}

export function validateCredentials(username, password, requirePassword = true) {
  const cleanUser = normalizeUsername(username)
  if (!/^[a-z0-9_.-]{3,32}$/.test(cleanUser)) {
    return {
      ok: false,
      error: 'Username must be 3–32 characters (letters, numbers, _, ., -).'
    }
  }
  const passStr = String(password || '')
  if (requirePassword && (passStr.length < 4 || passStr.length > 128)) {
    return {
      ok: false,
      error: 'Password must be between 4 and 128 characters.'
    }
  }
  return { ok: true, username: cleanUser }
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex')
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex')
  return `${salt}:${derived}`
}

export function verifyPassword(password, storedHash) {
  const [salt, expectedHex] = String(storedHash || '').split(':')
  if (!salt || !expectedHex) return false
  const derived = crypto.scryptSync(String(password), salt, 64)
  const expected = Buffer.from(expectedHex, 'hex')
  if (derived.length !== expected.length) return false
  return crypto.timingSafeEqual(derived, expected)
}

function verifySecretKey(envVarName, candidate) {
  const expected = String(process.env[envVarName] || '').trim()
  const provided = String(candidate || '').trim()
  if (!expected || !provided) return false
  const a = crypto.createHash('sha256').update(expected).digest()
  const b = crypto.createHash('sha256').update(provided).digest()
  return crypto.timingSafeEqual(a, b)
}

export function isCreatorKeyConfigured() {
  return Boolean(String(process.env.KUROTO_CREATOR_KEY || '').trim())
}

export function verifyCreatorKey(candidate) {
  return verifySecretKey('KUROTO_CREATOR_KEY', candidate)
}

export function isDevKeyConfigured() {
  return Boolean(String(process.env.KUROTO_DEV_KEY || '').trim())
}

export function verifyDevKey(candidate) {
  return verifySecretKey('KUROTO_DEV_KEY', candidate)
}

function getSessionSecret() {
  return (
    process.env.KUROTO_SESSION_SECRET ||
    process.env.BLOB_READ_WRITE_TOKEN ||
    process.env.ANILIST_CLIENT_SECRET ||
    'kuroto-local-account-session-v1'
  )
}

export function signSessionToken(username) {
  const payloadObj = {
    u: normalizeUsername(username),
    exp: Date.now() + CACHE_TTL_SEC * 1000
  }
  const payloadB64 = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url')
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(payloadB64).digest('base64url')
  return `${payloadB64}.${sig}`
}

export function verifySessionToken(token) {
  const raw = String(token || '')
  const dot = raw.indexOf('.')
  if (dot <= 0) return null
  const payloadB64 = raw.slice(0, dot)
  const sig = raw.slice(dot + 1)
  const expected = crypto.createHmac('sha256', getSessionSecret()).update(payloadB64).digest('base64url')
  const sigBuf = Buffer.from(sig)
  const expBuf = Buffer.from(expected)
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null
  }
  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'))
    if (!parsed?.u || !parsed?.exp || parsed.exp < Date.now()) return null
    return parsed.u
  } catch {
    return null
  }
}

export function setSessionCookie(event, username) {
  const token = signSessionToken(username)
  setCookie(event, COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: CACHE_TTL_SEC
  })
}

export function clearSessionCookie(event) {
  deleteCookie(event, COOKIE_NAME, { path: '/' })
}

export function getSessionUsername(event) {
  const token = getCookie(event, COOKIE_NAME)
  return verifySessionToken(token)
}

export function hashKey(rawKey) {
  return crypto.createHash('sha256').update(String(rawKey || '').trim().toLowerCase()).digest('hex').slice(0, 32)
}

function getCloudflareKv(event) {
  return event?.context?.cloudflare?.env?.KUROTO_ACCOUNTS || null
}

async function getVercelRuntimeCache() {
  try {
    const { getCache } = await import('@vercel/functions')
    return getCache({ namespace: 'kuroto-accounts' })
  } catch {
    return null
  }
}

async function getVercelBlobClient() {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return null
  if (Date.now() < blobSuspendedUntil) return null
  try {
    return await import('@vercel/blob')
  } catch {
    return null
  }
}

function handleBlobError(context, err) {
  const msg = String(err?.message || err || '')
  if (/suspended/i.test(msg)) {
    const alreadyCooling = Date.now() < blobSuspendedUntil
    blobSuspendedUntil = Date.now() + BLOB_SUSPEND_BACKOFF_MS
    if (!alreadyCooling) {
      console.warn(`[accountStore] blob store suspended (${context}); backing off for 10m and using runtime cache/tmp.`)
    }
    return
  }
  console.error(`[accountStore] blob ${context} failed:`, msg)
}

async function readTmpRecord(folder, key) {
  try {
    const [{ promises: fs }, pathMod] = await Promise.all([
      import('node:fs'),
      import('node:path')
    ])
    const file = pathMod.default.join('/tmp', folder, `${key}.json`)
    const raw = await fs.readFile(file, 'utf8')
    return JSON.parse(raw)
  } catch {
    return null
  }
}

async function writeTmpRecord(folder, key, data) {
  try {
    const [{ promises: fs }, pathMod] = await Promise.all([
      import('node:fs'),
      import('node:path')
    ])
    const dir = pathMod.default.join('/tmp', folder)
    await fs.mkdir(dir, { recursive: true })
    await fs.writeFile(pathMod.default.join(dir, `${key}.json`), JSON.stringify(data), 'utf8')
  } catch {}
}

export async function readStoreRecord(prefix, tmpFolder, key, validateFn, event = null) {
  const cacheKey = `${prefix}:${key}`
  const blobPath = `${tmpFolder}/${key}.json`

  const kv = getCloudflareKv(event)
  if (kv) {
    try {
      const fromKv = await kv.get(cacheKey, { type: 'json' })
      if (validateFn(fromKv)) return fromKv
    } catch {}
  }

  const runtimeCache = await getVercelRuntimeCache()

  const hasRemoteKv = isRemoteKvConfigured()
  if (hasRemoteKv) {
    const fromRemote = await remoteKvGet(cacheKey)
    if (validateFn(fromRemote)) {
      if (runtimeCache) {
        runtimeCache.set(cacheKey, fromRemote, {
          ttl: CACHE_TTL_SEC,
          tags: ['kuroto-accounts', cacheKey]
        }).catch(() => {})
      }
      await writeTmpRecord(tmpFolder, key, fromRemote)
      return fromRemote
    }
  }

  if (runtimeCache) {
    try {
      const cached = await runtimeCache.get(cacheKey)
      if (validateFn(cached)) return cached
    } catch {}
  }

  if (!kv && !hasRemoteKv) {
    const blob = await getVercelBlobClient()
    if (blob) {
      try {
        const res = await blob.get(blobPath, {
          access: 'private',
          useCache: false
        })
        if (res && res.statusCode === 200 && res.stream) {
          const text = await new Response(res.stream).text()
          const parsed = JSON.parse(text)
          if (validateFn(parsed)) {
            if (runtimeCache) {
              runtimeCache.set(cacheKey, parsed, {
                ttl: CACHE_TTL_SEC,
                tags: ['kuroto-accounts', cacheKey]
              }).catch(() => {})
            }
            await writeTmpRecord(tmpFolder, key, parsed)
            return parsed
          }
        }
      } catch (err) {
        handleBlobError(`read ${prefix}`, err)
      }
    }
  }

  const local = await readTmpRecord(tmpFolder, key)
  return validateFn(local) ? local : null
}

export async function writeStoreRecord(prefix, tmpFolder, key, payload, event = null) {
  const cacheKey = `${prefix}:${key}`
  const blobPath = `${tmpFolder}/${key}.json`
  const ttlSec = isPermanentPrefix(prefix) ? 0 : CACHE_TTL_SEC

  await writeTmpRecord(tmpFolder, key, payload)

  const kv = getCloudflareKv(event)
  if (kv) {
    try {
      const opts = ttlSec >= 60 ? { expirationTtl: ttlSec } : undefined
      await kv.put(cacheKey, JSON.stringify(payload), opts)
    } catch (err) {
      console.error(`[accountStore] kv write failed (${prefix}):`, err?.message || err)
    }
  }

  const hasRemoteKv = isRemoteKvConfigured()
  if (hasRemoteKv) {
    await remoteKvPut(cacheKey, payload, ttlSec)
  }

  const runtimeCache = await getVercelRuntimeCache()
  if (runtimeCache) {
    try {
      await runtimeCache.set(cacheKey, payload, {
        ttl: CACHE_TTL_SEC,
        tags: ['kuroto-accounts', cacheKey]
      })
    } catch {}
  }

  if (!kv && !hasRemoteKv) {
    const blob = await getVercelBlobClient()
    if (blob) {
      try {
        await blob.put(blobPath, JSON.stringify(payload), {
          access: 'private',
          addRandomSuffix: false,
          allowOverwrite: true,
          contentType: 'application/json'
        })
      } catch (err) {
        handleBlobError(`write ${prefix}`, err)
      }
    }
  }

  return payload
}

export async function readDirectoryUsers(event = null) {
  const rec = await readStoreRecord(
    'dir',
    'kuroto-directory',
    'users-v1',
    (obj) => Boolean(obj && Array.isArray(obj.users)),
    event
  )
  return rec?.users || []
}

export async function upsertDirectoryUser(account, event = null) {
  if (!account?.username) return
  try {
    const pub = toPublicUser(account)
    const entry = {
      username: pub.username,
      name: pub.name,
      role: pub.role,
      devTitle: pub.devTitle || '',
      avatar: pub.avatar?.large || '/avatar-fallback.svg',
      profile: {
        displayName: pub.profile?.displayName || pub.name,
        bio: pub.profile?.bio || '',
        status: pub.profile?.status || 'online',
        customStatusEmoji: pub.profile?.customStatusEmoji || '',
        customStatusText: pub.profile?.customStatusText || '',
        avatarDecoration: pub.profile?.avatarDecoration || 'bunny-ears',
        bannerPreset: pub.profile?.bannerPreset || 'crimson-eclipse',
        profileEffect: pub.profile?.profileEffect || 'none',
        nameplateStyle: pub.profile?.nameplateStyle || 'crimson-glow',
        themeColors: pub.profile?.themeColors || { primary: '#dc2626', accent: '#18181b' },
        badges: Array.isArray(pub.profile?.badges) ? pub.profile.badges : [],
        favoriteGenres: Array.isArray(pub.profile?.favoriteGenres) ? pub.profile.favoriteGenres : []
      },
      lastSeenAt: Date.now()
    }
    const existing = await readDirectoryUsers(event)
    const filtered = existing.filter(u => u && u.username !== entry.username)
    const next = [entry, ...filtered].slice(0, 200)
    await writeStoreRecord('dir', 'kuroto-directory', 'users-v1', { users: next, updatedAt: Date.now() }, event)
  } catch {}
}

export async function readAccount(username, event = null) {
  const key = hashKey(username)
  return await readStoreRecord(
    'acct',
    'kuroto-accounts',
    key,
    (obj) => Boolean(obj && typeof obj === 'object' && obj.username),
    event
  )
}

export async function writeAccount(account, event = null) {
  const key = hashKey(account.username)
  const payload = {
    ...account,
    updatedAt: Date.now()
  }
  await writeStoreRecord('acct', 'kuroto-accounts', key, payload, event)
  await upsertDirectoryUser(payload, event)
  return payload
}

export async function readPerkGrant(username, event = null) {
  const key = hashKey(username)
  return await readStoreRecord(
    'grant',
    'kuroto-grants',
    key,
    (obj) => Boolean(obj && typeof obj === 'object' && obj.username),
    event
  )
}

export async function writePerkGrant(grant, event = null) {
  const key = hashKey(grant.username)
  const payload = {
    ...grant,
    username: normalizeUsername(grant.username),
    updatedAt: Date.now()
  }
  return await writeStoreRecord('grant', 'kuroto-grants', key, payload, event)
}

export async function applyPendingPerkGrant(account, event = null) {
  if (!account?.username) return account
  const grant = await readPerkGrant(account.username, event)
  if (!grant) return account
  const grantTs = Number(grant.updatedAt || 0)
  const appliedTs = Number(account.perkSyncedAt || 0)
  if (grantTs <= appliedTs) return account

  const nextRole = grant.role === 'creator' ? 'creator' : grant.role === 'dev' ? 'dev' : 'member'
  const updated = {
    ...account,
    role: nextRole,
    devTitle: String(grant.devTitle || '').trim().slice(0, 40),
    grantedBy: grant.grantedBy || account.grantedBy || '',
    grantedAt: grantTs,
    perkSyncedAt: grantTs,
    profile: sanitizeProfile(account.profile || {}, nextRole)
  }
  await writeAccount(updated, event)
  return updated
}

function cleanMediaRef(val, maxLen = 220000) {
  if (typeof val !== 'string') return ''
  const trimmed = val.trim()
  if (!trimmed || trimmed.length > maxLen) return ''
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    /^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml);base64,/i.test(trimmed)
  ) {
    return trimmed
  }
  return ''
}

function cleanHexColor(val, fallback) {
  const str = String(val || '').trim()
  return /^#[0-9a-fA-F]{6}$/.test(str) ? str.toLowerCase() : fallback
}

function allowItemByRole(id, creatorOnlySet, devSet, role) {
  if (creatorOnlySet.has(id)) return hasRoleAccess(role, 'creator')
  if (devSet.has(id)) return hasRoleAccess(role, 'dev')
  return true
}

export function sanitizeProfile(profile = {}, role = 'member') {
  if (!profile || typeof profile !== 'object') return {}
  const safe = {}
  if (typeof profile.displayName === 'string') safe.displayName = profile.displayName.trim().slice(0, 40)
  if (typeof profile.pronouns === 'string') safe.pronouns = profile.pronouns.trim().slice(0, 32)
  if (typeof profile.bio === 'string') safe.bio = profile.bio.slice(0, 300)
  if (typeof profile.status === 'string' && ['online', 'watching', 'idle', 'dnd', 'invisible'].includes(profile.status)) {
    safe.status = profile.status
  }
  if (typeof profile.customStatusEmoji === 'string') safe.customStatusEmoji = profile.customStatusEmoji.trim().slice(0, 12)
  if (typeof profile.customStatusText === 'string') safe.customStatusText = profile.customStatusText.trim().slice(0, 80)
  if (typeof profile.avatar === 'string') safe.avatar = cleanMediaRef(profile.avatar)

  if (typeof profile.avatarDecoration === 'string') {
    const dec = profile.avatarDecoration.trim().slice(0, 40)
    safe.avatarDecoration = allowItemByRole(dec, CREATOR_ONLY_DECORATIONS, DEV_DECORATIONS, role) ? dec : 'bunny-ears'
  }
  if (typeof profile.bannerPreset === 'string') safe.bannerPreset = profile.bannerPreset.trim().slice(0, 40)
  if (typeof profile.bannerUrl === 'string') safe.bannerUrl = cleanMediaRef(profile.bannerUrl)

  if (typeof profile.profileEffect === 'string') {
    const eff = profile.profileEffect.trim().slice(0, 40)
    safe.profileEffect = allowItemByRole(eff, CREATOR_ONLY_EFFECTS, DEV_EFFECTS, role) ? eff : 'crimson-embers'
  }
  if (typeof profile.nameplateStyle === 'string') {
    const np = profile.nameplateStyle.trim().slice(0, 40)
    safe.nameplateStyle = allowItemByRole(np, CREATOR_ONLY_NAMEPLATES, DEV_NAMEPLATES, role) ? np : 'crimson-glow'
  }

  if (profile.themeColors && typeof profile.themeColors === 'object') {
    safe.themeColors = {
      primary: cleanHexColor(profile.themeColors.primary, '#dc2626'),
      accent: cleanHexColor(profile.themeColors.accent, '#18181b')
    }
  }
  if (Array.isArray(profile.badges)) {
    safe.badges = profile.badges
      .filter(b => typeof b === 'string')
      .filter(b => allowItemByRole(b, CREATOR_ONLY_BADGES, DEV_BADGES, role))
      .slice(0, 10)
  }
  if (Array.isArray(profile.favoriteGenres)) {
    safe.favoriteGenres = profile.favoriteGenres.filter(g => typeof g === 'string').map(g => g.trim().slice(0, 24)).filter(Boolean).slice(0, 6)
  }
  if (typeof profile.favoriteQuote === 'string') safe.favoriteQuote = profile.favoriteQuote.trim().slice(0, 120)
  if (Number.isFinite(Number(profile.updatedAt))) safe.updatedAt = Number(profile.updatedAt)
  return safe
}

export function sanitizeSnapshot(snapshot = {}, role = 'member') {
  const safe = {}
  if (snapshot.preferences && typeof snapshot.preferences === 'object') {
    safe.preferences = snapshot.preferences
  }
  if (snapshot.watchlist && typeof snapshot.watchlist === 'object') {
    safe.watchlist = snapshot.watchlist
  }
  if (snapshot.progress && typeof snapshot.progress === 'object') {
    safe.progress = snapshot.progress
  }
  if (snapshot.ratings && typeof snapshot.ratings === 'object') {
    safe.ratings = snapshot.ratings
  }
  if (snapshot.profile && typeof snapshot.profile === 'object') {
    safe.profile = sanitizeProfile(snapshot.profile, role)
  }
  return safe
}

export function mergeSnapshots(existing = {}, incoming = {}, role = 'member') {
  const a = sanitizeSnapshot(existing, role)
  const b = sanitizeSnapshot(incoming, role)

  const mergeByUpdatedAt = (mapA = {}, mapB = {}) => {
    const out = { ...mapA }
    for (const [k, v] of Object.entries(mapB)) {
      if (!v || typeof v !== 'object') {
        out[k] = v
        continue
      }
      const prev = out[k]
      const prevTs = Number(prev?.updatedAt || 0)
      const nextTs = Number(v?.updatedAt || 0)
      if (!prev || nextTs >= prevTs) {
        out[k] = v
      }
    }
    return out
  }

  const prevPrefs = a.preferences || {}
  const nextPrefs = b.preferences || {}
  const useNextPrefs = Number(nextPrefs.updatedAt || 0) >= Number(prevPrefs.updatedAt || 0)
  const mergedPlayer = useNextPrefs
    ? { ...(prevPrefs.player || {}), ...(nextPrefs.player || {}) }
    : { ...(nextPrefs.player || {}), ...(prevPrefs.player || {}) }

  const mergedPrefs = useNextPrefs
    ? { ...prevPrefs, ...nextPrefs, player: mergedPlayer }
    : { ...nextPrefs, ...prevPrefs, player: mergedPlayer }

  const prevProfile = a.profile || {}
  const nextProfile = b.profile || {}
  const useNextProfile = Number(nextProfile.updatedAt || 0) >= Number(prevProfile.updatedAt || 0)
  const mergedProfile = sanitizeProfile(
    useNextProfile ? { ...prevProfile, ...nextProfile } : { ...nextProfile, ...prevProfile },
    role
  )

  return {
    preferences: mergedPrefs,
    watchlist: mergeByUpdatedAt(a.watchlist, b.watchlist),
    progress: mergeByUpdatedAt(a.progress, b.progress),
    ratings: { ...(a.ratings || {}), ...(b.ratings || {}) },
    profile: mergedProfile
  }
}

export function toPublicUser(account) {
  const role = getEffectiveRole(account)
  const prof = sanitizeProfile(account.profile || {}, role)
  const base = {
    id: account.username,
    username: account.username,
    name: prof.displayName || account.displayName || account.username,
    avatar: { large: prof.avatar || '/avatar-fallback.svg' },
    createdAt: Math.floor((account.createdAt || Date.now()) / 1000),
    provider: 'local',
    role,
    devTitle: account.devTitle || '',
    grantedBy: account.grantedBy || '',
    profile: prof
  }
  if (role === 'creator') {
    base.issuedGrants = Array.isArray(account.issuedGrants) ? account.issuedGrants : []
  }
  return base
}
