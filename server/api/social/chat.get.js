import { getSessionUsername } from '../../utils/accountStore'
import {
  buildUserCardMap,
  cardOrFallback,
  COMMUNITY_CHANNELS,
  readChatMessages,
  resolveRoomId
} from '../../utils/socialStore'

export default defineEventHandler(async (event) => {
  const viewer = getSessionUsername(event)
  const query = getQuery(event)
  const res = resolveRoomId(query?.room, viewer)

  if (!res.ok) {
    throw createError({ statusCode: 401, statusMessage: res.error })
  }

  const messages = await readChatMessages(res.roomId, event)
  const authors = messages.map(m => m?.author).filter(Boolean)
  if (res.peer) authors.push(res.peer)
  const cardMap = await buildUserCardMap(authors, event)

  const hydratedMessages = messages.map((m) => {
    const authorCard = cardOrFallback(m.author, cardMap)
    return {
      ...m,
      authorName: authorCard.name || m.authorName || m.author,
      authorAvatar: authorCard.avatar || m.authorAvatar || '/avatar-fallback.svg',
      authorRole: authorCard.role || m.authorRole || 'member',
      authorDecoration: authorCard.profile?.avatarDecoration || m.authorDecoration || 'bunny-ears',
      authorCard
    }
  })

  return {
    roomId: res.roomId,
    isDm: res.isDm,
    peerCard: res.peer ? cardOrFallback(res.peer, cardMap) : null,
    channels: COMMUNITY_CHANNELS,
    messages: hydratedMessages
  }
})
