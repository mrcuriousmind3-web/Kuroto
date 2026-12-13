import {
  getSessionUsername,
  readAccount,
  writeAccount,
  applyPendingPerkGrant,
  getEffectiveRole,
  mergeSnapshots,
  sanitizeSnapshot,
  toPublicUser
} from '../../../utils/accountStore'

export default defineEventHandler(async (event) => {
  const username = getSessionUsername(event)
  if (!username) {
    throw createError({ statusCode: 401, statusMessage: 'Not signed in.' })
  }

  let existing = await readAccount(username, event)
  if (!existing) {
    throw createError({ statusCode: 401, statusMessage: 'Account not found.' })
  }

  existing = await applyPendingPerkGrant(existing, event)
  const role = getEffectiveRole(existing)

  const body = await readBody(event)
  const incoming = sanitizeSnapshot(body || {}, role)
  const merged = mergeSnapshots(
    {
      preferences: existing.preferences,
      watchlist: existing.watchlist,
      progress: existing.progress,
      ratings: existing.ratings,
      profile: existing.profile
    },
    incoming,
    role
  )

  const updated = await writeAccount({
    ...existing,
    ...merged
  }, event)

  return {
    success: true,
    user: toPublicUser(updated),
    data: {
      preferences: updated.preferences,
      watchlist: updated.watchlist,
      progress: updated.progress,
      ratings: updated.ratings,
      profile: updated.profile || {}
    }
  }
})
