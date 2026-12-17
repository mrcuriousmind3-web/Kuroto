import {
  getSessionUsername,
  readAccount,
  readDirectoryUsers,
  upsertDirectoryUser
} from '../../utils/accountStore'
import {
  buildUserCardMap,
  cardOrFallback,
  readFriendsState
} from '../../utils/socialStore'

export default defineEventHandler(async (event) => {
  const username = getSessionUsername(event)
  let selfState = { friends: [], incomingRequests: [], outgoingRequests: [] }

  if (username) {
    const acct = await readAccount(username, event)
    if (acct) {
      await upsertDirectoryUser(acct, event)
    }
    selfState = await readFriendsState(username, event)
  }

  const allNeeded = [
    ...(selfState.friends || []),
    ...(selfState.incomingRequests || []),
    ...(selfState.outgoingRequests || [])
  ]
  const cardMap = await buildUserCardMap(allNeeded, event)
  const directoryRaw = await readDirectoryUsers(event)
  const directory = directoryRaw.filter(u => u?.username && u.username !== username).slice(0, 60)

  return {
    loggedIn: Boolean(username),
    username: username || null,
    friends: (selfState.friends || []).map(u => cardOrFallback(u, cardMap)),
    incoming: (selfState.incomingRequests || []).map(u => cardOrFallback(u, cardMap)),
    outgoing: (selfState.outgoingRequests || []).map(u => cardOrFallback(u, cardMap)),
    directory
  }
})
