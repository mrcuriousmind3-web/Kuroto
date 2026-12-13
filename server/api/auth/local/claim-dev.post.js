import {
  getSessionUsername,
  readAccount,
  writeAccount,
  writePerkGrant,
  verifyDevKey,
  isDevKeyConfigured,
  getEffectiveRole,
  sanitizeProfile,
  toPublicUser
} from '../../../utils/accountStore'

export default defineEventHandler(async (event) => {
  const username = getSessionUsername(event)
  if (!username) {
    throw createError({ statusCode: 401, statusMessage: 'Please sign in first.' })
  }

  if (!isDevKeyConfigured()) {
    throw createError({ statusCode: 503, statusMessage: 'Dev code is not configured on the server.' })
  }

  const body = await readBody(event)
  const { devKey, devTitle } = body || {}

  if (!verifyDevKey(devKey)) {
    throw createError({ statusCode: 403, statusMessage: 'Invalid Dev Code.' })
  }

  const existing = await readAccount(username, event)
  if (!existing) {
    throw createError({ statusCode: 404, statusMessage: 'Account not found.' })
  }

  const currentRole = getEffectiveRole(existing)
  const nextRole = currentRole === 'creator' ? 'creator' : 'dev'
  const cleanTitle = String(devTitle || existing.devTitle || (nextRole === 'creator' ? 'Website Creator' : 'Fellow Developer')).trim().slice(0, 40)
  const grantTs = Date.now()

  await writePerkGrant({
    username: existing.username,
    role: nextRole,
    devTitle: cleanTitle,
    grantedBy: existing.grantedBy || 'dev-code',
    updatedAt: grantTs
  }, event)

  const updated = await writeAccount({
    ...existing,
    role: nextRole,
    devTitle: cleanTitle,
    grantedBy: existing.grantedBy || 'dev-code',
    grantedAt: grantTs,
    perkSyncedAt: grantTs,
    profile: sanitizeProfile(existing.profile || {}, nextRole)
  }, event)

  return {
    success: true,
    user: toPublicUser(updated),
    data: {
      preferences: updated.preferences || {},
      watchlist: updated.watchlist || {},
      progress: updated.progress || {},
      ratings: updated.ratings || {},
      profile: updated.profile || {}
    }
  }
})
