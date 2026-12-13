import crypto from 'node:crypto'

const CACHE_TTL_SEC = 60 * 60 * 24 * 30 // 30 days
const COOKIE_NAME = 'kuroto_session'

export function normalizeUsername(raw) {
  return String(raw || '').trim().toLowerCase()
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

function accountKey(username) {
  return crypto.createHash('sha256').update(normalizeUsername(username)).digest('hex').slice(0, 32)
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
  try {
    return await import('@vercel/blob')
  } catch {
    return null
  }
}

async function readTmpCache(key) {
  try {
    const [{ promises: fs }, pathMod] = await Promise.all([
      import('node:fs'),
      import('node:path')
    ])
    const file = pathMod.default.join('/tmp', 'kuroto-accounts-cache', `${key}.json`)
    const raw = await fs.readFile(file, 'utf8')
    return JSON.parse(raw)
  } catch {
    return null
  }
}

async function writeTmpCache(key, data) {
  try {
    const [{ promises: fs }, pathMod] = await Promise.all([
      import('node:fs'),
      import('node:path')
    ])
    const dir = pathMod.default.join('/tmp', 'kuroto-accounts-cache')
    await fs.mkdir(dir, { recursive: true })
    await fs.writeFile(pathMod.default.join(dir, `${key}.json`), JSON.stringify(data), 'utf8')
  } catch {}
}

export async function readAccount(username, event = null) {
  const key = accountKey(username)

  const kv = getCloudflareKv(event)
  if (kv) {
    try {
      const fromKv = await kv.get(`acct:${key}`, { type: 'json' })
      if (fromKv && typeof fromKv === 'object' && fromKv.username) {
        return fromKv
      }
    } catch {}
  }

  const runtimeCache = await getVercelRuntimeCache()
  if (runtimeCache) {
    try {
      const cached = await runtimeCache.get(`acct:${key}`)
      if (cached && typeof cached === 'object' && cached.username) {
        return cached
      }
    } catch {}
  }

  const blob = await getVercelBlobClient()
  if (blob) {
    try {
      const res = await blob.get(`kuroto-accounts/${key}.json`, {
        access: 'private',
        useCache: false
      })
      if (res && res.statusCode === 200 && res.stream) {
        const text = await new Response(res.stream).text()
        const parsed = JSON.parse(text)
        if (parsed && parsed.username) {
          if (runtimeCache) {
            runtimeCache.set(`acct:${key}`, parsed, {
              ttl: CACHE_TTL_SEC,
              tags: ['kuroto-accounts', `acct:${key}`]
            }).catch(() => {})
          }
          await writeTmpCache(key, parsed)
          return parsed
        }
      }
    } catch {}
  }

  return await readTmpCache(key)
}

export async function writeAccount(account, event = null) {
  const key = accountKey(account.username)
  const payload = {
    ...account,
    updatedAt: Date.now()
  }

  await writeTmpCache(key, payload)

  const kv = getCloudflareKv(event)
  if (kv) {
    try {
      await kv.put(`acct:${key}`, JSON.stringify(payload), {
        expirationTtl: CACHE_TTL_SEC
      })
    } catch (err) {
      console.error('[accountStore] kv write failed:', err?.message || err)
    }
  }

  const runtimeCache = await getVercelRuntimeCache()
  if (runtimeCache) {
    try {
      await runtimeCache.set(`acct:${key}`, payload, {
        ttl: CACHE_TTL_SEC,
        tags: ['kuroto-accounts', `acct:${key}`]
      })
    } catch {}
  }

  const blob = await getVercelBlobClient()
  if (blob) {
    try {
      await blob.put(`kuroto-accounts/${key}.json`, JSON.stringify(payload), {
        access: 'private',
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: 'application/json'
      })
    } catch (err) {
      console.error('[accountStore] blob write failed:', err?.message || err)
    }
  }

  return payload
}

export function sanitizeSnapshot(snapshot = {}) {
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
  return safe
}

export function mergeSnapshots(existing = {}, incoming = {}) {
  const a = sanitizeSnapshot(existing)
  const b = sanitizeSnapshot(incoming)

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

  return {
    preferences: mergedPrefs,
    watchlist: mergeByUpdatedAt(a.watchlist, b.watchlist),
    progress: mergeByUpdatedAt(a.progress, b.progress),
    ratings: { ...(a.ratings || {}), ...(b.ratings || {}) }
  }
}

export function toPublicUser(account) {
  return {
    id: account.username,
    username: account.username,
    name: account.displayName || account.username,
    avatar: { large: '/avatar-fallback.svg' },
    createdAt: Math.floor((account.createdAt || Date.now()) / 1000),
    provider: 'local'
  }
}
