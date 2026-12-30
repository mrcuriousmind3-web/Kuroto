import crypto from 'node:crypto'
import {
  normalizeUsername,
  hashPassword,
  readAccount,
  writeAccount,
  getSessionUsername,
  setSessionCookie,
  sanitizeProfile,
  toPublicUser
} from './accountStore'

const ANILIST_COLOR_MAP = {
  blue: { primary: '#3db4f2', accent: '#0f172a' },
  purple: { primary: '#c063ff', accent: '#2e1065' },
  pink: { primary: '#fc9dd6', accent: '#500724' },
  orange: { primary: '#ef881a', accent: '#431407' },
  red: { primary: '#e13333', accent: '#450a0a' },
  green: { primary: '#4cca51', accent: '#052e16' },
  gray: { primary: '#677b94', accent: '#18181b' }
}

export function mapAniListProfileColor(rawColor) {
  const key = String(rawColor || '').trim().toLowerCase()
  if (ANILIST_COLOR_MAP[key]) return { ...ANILIST_COLOR_MAP[key] }
  if (/^#[0-9a-f]{6}$/.test(key)) {
    return { primary: key, accent: '#18181b' }
  }
  return { ...ANILIST_COLOR_MAP.blue }
}

export async function fetchAniListViewer(accessToken) {
  const res = await fetch('https://graphql.anilist.co', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      Accept: 'application/json'
    },
    body: JSON.stringify({
      query: `
        query {
          Viewer {
            id
            name
            about(asHtml: false)
            avatar { large medium }
            bannerImage
            options {
              profileColor
            }
          }
        }
      `
    })
  })
  const json = await res.json().catch(() => ({}))
  const viewer = json?.data?.Viewer
  if (!res.ok || !viewer?.id) return null
  return viewer
}

function buildSafeAniListUsername(viewer) {
  const cleaned = normalizeUsername(viewer?.name || '')
    .replace(/[^a-z0-9_.-]/g, '')
    .slice(0, 32)
  if (cleaned.length >= 3) return cleaned
  return `anilist_${viewer.id}`
}

export async function syncAniListToKurotoAccount(accessToken, event) {
  const viewer = await fetchAniListViewer(accessToken)
  if (!viewer) return null

  const themeColors = mapAniListProfileColor(viewer.options?.profileColor)
  const avatarUrl = viewer.avatar?.large || viewer.avatar?.medium || '/avatar-fallback.svg'
  const bannerUrl = typeof viewer.bannerImage === 'string' ? viewer.bannerImage : ''
  const aboutText = typeof viewer.about === 'string' ? viewer.about.replace(/<[^>]+>/g, '').trim().slice(0, 280) : ''

  // 1. Prefer the currently signed-in Kuroto account if present
  const existingSessionUser = getSessionUsername(event)
  let account = existingSessionUser ? await readAccount(existingSessionUser, event) : null

  // 2. Otherwise match/create a dedicated Kuroto account for this AniList user
  if (!account) {
    const preferredUsername = buildSafeAniListUsername(viewer)
    const fallbackUsername = `anilist_${viewer.id}`

    const byPreferred = await readAccount(preferredUsername, event)
    if (byPreferred && Number(byPreferred.anilistId) === Number(viewer.id)) {
      account = byPreferred
    } else if (!byPreferred) {
      account = null
      var targetUsername = preferredUsername
    } else {
      const byFallback = await readAccount(fallbackUsername, event)
      if (byFallback) {
        account = byFallback
      } else {
        var targetUsername = fallbackUsername
      }
    }

    if (!account) {
      const randomPass = crypto.randomBytes(32).toString('hex')
      const profile = sanitizeProfile(
        {
          displayName: viewer.name || targetUsername,
          bio: aboutText || `Synced with AniList (@${viewer.name}).`,
          status: 'online',
          customStatusEmoji: '✨',
          customStatusText: 'Synced with AniList',
          avatar: avatarUrl,
          bannerUrl,
          bannerPreset: 'crimson-eclipse',
          avatarDecoration: 'none',
          profileEffect: 'none',
          nameplateStyle: 'default',
          themeColors,
          badges: ['nitro-free', 'cloud-synced'],
          updatedAt: Date.now()
        },
        'member'
      )

      account = {
        username: targetUsername,
        displayName: viewer.name || targetUsername,
        passwordHash: hashPassword(randomPass),
        role: 'member',
        anilistId: viewer.id,
        anilistName: viewer.name,
        anilistColor: themeColors.primary,
        preferences: {},
        watchlist: {},
        progress: {},
        ratings: {},
        profile,
        createdAt: Date.now()
      }

      await writeAccount(account, event)
      setSessionCookie(event, account.username)
      return { viewer, account: toPublicUser(account), created: true, themeColors }
    }
  }

  // 3. Link AniList and automatically sync the AniList profile color onto the connected Kuroto account
  const role = String(account.role || 'member').toLowerCase()
  const existingProfile = account.profile || {}
  const nextProfile = sanitizeProfile(
    {
      ...existingProfile,
      displayName: existingProfile.displayName || viewer.name || account.username,
      avatar:
        !existingProfile.avatar || existingProfile.avatar === '/avatar-fallback.svg'
          ? avatarUrl
          : existingProfile.avatar,
      bannerUrl: existingProfile.bannerUrl || bannerUrl,
      themeColors,
      badges: Array.isArray(existingProfile.badges)
        ? existingProfile.badges.includes('cloud-synced')
          ? existingProfile.badges
          : [...existingProfile.badges, 'cloud-synced']
        : ['nitro-free', 'cloud-synced'],
      updatedAt: Date.now()
    },
    role === 'creator' || role === 'dev' ? role : 'member'
  )

  account = {
    ...account,
    anilistId: viewer.id,
    anilistName: viewer.name,
    anilistColor: themeColors.primary,
    profile: nextProfile
  }

  await writeAccount(account, event)
  setSessionCookie(event, account.username)
  return { viewer, account: toPublicUser(account), created: false, themeColors }
}
