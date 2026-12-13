import {
  validateCredentials,
  hashPassword,
  readAccount,
  writeAccount,
  readPerkGrant,
  setSessionCookie,
  sanitizeSnapshot,
  toPublicUser
} from '../../../utils/accountStore'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { username, password, displayName, snapshot } = body || {}

  const check = validateCredentials(username, password, true)
  if (!check.ok) {
    throw createError({ statusCode: 400, statusMessage: check.error })
  }

  const existing = await readAccount(check.username, event)
  if (existing) {
    throw createError({
      statusCode: 409,
      statusMessage: 'That username is already taken. Switch to Sign In or choose another username.'
    })
  }

  const pendingGrant = await readPerkGrant(check.username, event)
  const initialRole = pendingGrant && ['creator', 'dev'].includes(pendingGrant.role) ? pendingGrant.role : 'member'
  const cleanSnapshot = sanitizeSnapshot(snapshot, initialRole)

  const account = {
    username: check.username,
    displayName: String(displayName || cleanSnapshot.profile?.displayName || username || check.username).trim().slice(0, 40) || check.username,
    passwordHash: hashPassword(password),
    role: initialRole,
    devTitle: pendingGrant?.devTitle || '',
    grantedBy: pendingGrant?.grantedBy || '',
    grantedAt: pendingGrant?.updatedAt || 0,
    perkSyncedAt: pendingGrant?.updatedAt || 0,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    preferences: cleanSnapshot.preferences || {},
    watchlist: cleanSnapshot.watchlist || {},
    progress: cleanSnapshot.progress || {},
    ratings: cleanSnapshot.ratings || {},
    profile: cleanSnapshot.profile || {}
  }

  await writeAccount(account, event)
  setSessionCookie(event, account.username)

  return {
    success: true,
    user: toPublicUser(account),
    data: {
      preferences: account.preferences,
      watchlist: account.watchlist,
      progress: account.progress,
      ratings: account.ratings,
      profile: account.profile
    }
  }
})
