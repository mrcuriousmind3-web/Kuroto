import {
  getSessionUsername,
  readAccount,
  applyPendingPerkGrant,
  toPublicUser
} from '../../../utils/accountStore'

export default defineEventHandler(async (event) => {
  const username = getSessionUsername(event)
  if (!username) {
    return { loggedIn: false, user: null }
  }

  let account = await readAccount(username, event)
  if (!account) {
    return { loggedIn: false, user: null }
  }

  account = await applyPendingPerkGrant(account, event)

  return {
    loggedIn: true,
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
