import {
  getSessionUsername,
  readAccount,
  writeAccount,
  mergeSnapshots,
  sanitizeSnapshot
} from '../../../utils/accountStore'

export default defineEventHandler(async (event) => {
  const username = getSessionUsername(event)
  if (!username) {
    throw createError({ statusCode: 401, statusMessage: 'Not signed in.' })
  }

  const existing = await readAccount(username, event)
  if (!existing) {
    throw createError({ statusCode: 401, statusMessage: 'Account not found.' })
  }

  const body = await readBody(event)
  const incoming = sanitizeSnapshot(body || {})
  const merged = mergeSnapshots(
    {
      preferences: existing.preferences,
      watchlist: existing.watchlist,
      progress: existing.progress,
      ratings: existing.ratings,
      profile: existing.profile
    },
    incoming
  )

  const updated = await writeAccount({
    ...existing,
    ...merged
  }, event)

  return {
    success: true,
    data: {
      preferences: updated.preferences,
      watchlist: updated.watchlist,
      progress: updated.progress,
      ratings: updated.ratings,
      profile: updated.profile || {}
    }
  }
})
