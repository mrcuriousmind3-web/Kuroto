import {
  getSessionUsername,
  readAccount,
  writeAccount,
  writePerkGrant,
  verifyCreatorKey,
  isCreatorKeyConfigured,
  sanitizeProfile,
  toPublicUser
} from '../../../utils/accountStore'

export default defineEventHandler(async (event) => {
  const username = getSessionUsername(event)
  if (!username) {
    throw createError({ statusCode: 401, statusMessage: 'Please sign in first.' })
  }

  if (!isCreatorKeyConfigured()) {
    throw createError({ statusCode: 503, statusMessage: 'Creator verification key is not configured on the server.' })
  }

  const body = await readBody(event)
  const { creatorKey, devTitle } = body || {}

  if (!verifyCreatorKey(creatorKey)) {
    throw createError({ statusCode: 403, statusMessage: 'Invalid Creator Key.' })
  }

  const existing = await readAccount(username, event)
  if (!existing) {
    throw createError({ statusCode: 404, statusMessage: 'Account not found.' })
  }

  const cleanTitle = String(devTitle || existing.devTitle || 'Website Creator').trim().slice(0, 40) || 'Website Creator'
  const grantTs = Date.now()

  await writePerkGrant({
    username: existing.username,
    role: 'creator',
    devTitle: cleanTitle,
    grantedBy: existing.username,
    updatedAt: grantTs
  }, event)

  const updated = await writeAccount({
    ...existing,
    role: 'creator',
    devTitle: cleanTitle,
    grantedBy: existing.username,
    grantedAt: grantTs,
    perkSyncedAt: grantTs,
    profile: sanitizeProfile(existing.profile || {}, 'creator'),
    issuedGrants: Array.isArray(existing.issuedGrants) ? existing.issuedGrants : []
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
