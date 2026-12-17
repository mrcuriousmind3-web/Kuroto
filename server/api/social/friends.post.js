import {
  getSessionUsername,
  normalizeUsername,
  readAccount
} from '../../utils/accountStore'
import {
  buildUserCardMap,
  cardOrFallback,
  readFriendsState,
  writeFriendsState
} from '../../utils/socialStore'

export default defineEventHandler(async (event) => {
  const actor = getSessionUsername(event)
  if (!actor) {
    throw createError({ statusCode: 401, statusMessage: 'Sign in with a free Kuroto account to add or manage friends.' })
  }

  const body = await readBody(event)
  const action = String(body?.action || '').trim()
  const target = normalizeUsername(body?.username)

  if (!target || target === actor) {
    throw createError({ statusCode: 400, statusMessage: 'Enter a valid Kuroto username.' })
  }

  const targetAccount = await readAccount(target, event)
  if (!targetAccount && action === 'request') {
    throw createError({ statusCode: 404, statusMessage: `User "@${target}" was not found. Ask them to sign up on Kuroto first!` })
  }

  const actorState = await readFriendsState(actor, event)
  const targetState = await readFriendsState(target, event)

  if (action === 'request') {
    if (actorState.friends.includes(target)) {
      return { ok: true, message: `@${target} is already your friend!` }
    }
    // If target already sent us a request, auto-accept symmetrically!
    if (actorState.incomingRequests.includes(target)) {
      actorState.incomingRequests = actorState.incomingRequests.filter(u => u !== target)
      actorState.friends = [...actorState.friends, target]
      targetState.outgoingRequests = targetState.outgoingRequests.filter(u => u !== actor)
      targetState.friends = [...targetState.friends, actor]
    } else {
      actorState.outgoingRequests = [...actorState.outgoingRequests, target]
      targetState.incomingRequests = [...targetState.incomingRequests, actor]
    }
  } else if (action === 'accept') {
    actorState.incomingRequests = actorState.incomingRequests.filter(u => u !== target)
    actorState.friends = [...actorState.friends, target]
    targetState.outgoingRequests = targetState.outgoingRequests.filter(u => u !== actor)
    targetState.friends = [...targetState.friends, actor]
  } else if (action === 'decline') {
    actorState.incomingRequests = actorState.incomingRequests.filter(u => u !== target)
    targetState.outgoingRequests = targetState.outgoingRequests.filter(u => u !== actor)
  } else if (action === 'cancel') {
    actorState.outgoingRequests = actorState.outgoingRequests.filter(u => u !== target)
    targetState.incomingRequests = targetState.incomingRequests.filter(u => u !== actor)
  } else if (action === 'remove') {
    actorState.friends = actorState.friends.filter(u => u !== target)
    targetState.friends = targetState.friends.filter(u => u !== actor)
  } else {
    throw createError({ statusCode: 400, statusMessage: 'Invalid friend action.' })
  }

  const [savedActor] = await Promise.all([
    writeFriendsState(actor, actorState, event),
    writeFriendsState(target, targetState, event)
  ])

  const allNeeded = [
    ...savedActor.friends,
    ...savedActor.incomingRequests,
    ...savedActor.outgoingRequests
  ]
  const cardMap = await buildUserCardMap(allNeeded, event)

  return {
    ok: true,
    friends: savedActor.friends.map(u => cardOrFallback(u, cardMap)),
    incoming: savedActor.incomingRequests.map(u => cardOrFallback(u, cardMap)),
    outgoing: savedActor.outgoingRequests.map(u => cardOrFallback(u, cardMap))
  }
})
