import {
  validateCredentials,
  verifyPassword,
  readAccount,
  writeAccount,
  setSessionCookie,
  mergeSnapshots,
  toPublicUser
} from '../../../utils/accountStore'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { username, password, snapshot } = body || {}

  const check = validateCredentials(username, password, true)
  if (!check.ok) {
    throw createError({ statusCode: 400, statusMessage: check.error })
  }

  let account = await readAccount(check.username, event)
  if (!account) {
    throw createError({ statusCode: 401, statusMessage: 'Invalid username or password.' })
  }

  if (!verifyPassword(password, account.passwordHash)) {
    throw createError({ statusCode: 401, statusMessage: 'Invalid username or password.' })
  }

  if (snapshot && typeof snapshot === 'object') {
    const merged = mergeSnapshots(
      {
        preferences: account.preferences,
        watchlist: account.watchlist,
        progress: account.progress,
        ratings: account.ratings,
        profile: account.profile
      },
      snapshot
    )
    account = { ...account, ...merged }
    await writeAccount(account, event)
  }

  setSessionCookie(event, account.username)

  return {
    success: true,
    user: toPublicUser(account),
    data: {
      preferences: account.preferences || {},
      watchlist: account.watchlist || {},
      progress: account.progress || {},
      ratings: account.ratings || {},
      profile: account.profile || {}
    }
  }
})
