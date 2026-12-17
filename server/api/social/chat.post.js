import {
  getEffectiveRole,
  getSessionUsername,
  readAccount,
  toPublicUser
} from '../../utils/accountStore'
import {
  ALLOWED_REACTIONS,
  appendChatMessage,
  createMessageId,
  readChatMessages,
  resolveRoomId,
  saveChatMessages
} from '../../utils/socialStore'

export default defineEventHandler(async (event) => {
  const actor = getSessionUsername(event)
  if (!actor) {
    throw createError({ statusCode: 401, statusMessage: 'Sign in with a free Kuroto account to send messages.' })
  }

  const account = await readAccount(actor, event)
  if (!account) {
    throw createError({ statusCode: 401, statusMessage: 'Account session expired. Please sign in again.' })
  }

  const body = await readBody(event)
  const roomRes = resolveRoomId(body?.room, actor)
  if (!roomRes.ok) {
    throw createError({ statusCode: 403, statusMessage: roomRes.error })
  }

  const action = String(body?.action || 'send').trim()
  const roomId = roomRes.roomId

  if (action === 'react') {
    const messageId = String(body?.messageId || '').trim()
    const emoji = String(body?.emoji || '').trim()
    if (!messageId || !ALLOWED_REACTIONS.includes(emoji)) {
      throw createError({ statusCode: 400, statusMessage: 'Invalid reaction.' })
    }
    const msgs = await readChatMessages(roomId, event)
    const idx = msgs.findIndex(m => m?.id === messageId)
    if (idx === -1) throw createError({ statusCode: 404, statusMessage: 'Message not found.' })
    const target = { ...msgs[idx], reactions: { ...(msgs[idx].reactions || {}) } }
    const users = new Set(Array.isArray(target.reactions[emoji]) ? target.reactions[emoji] : [])
    if (users.has(actor)) users.delete(actor)
    else users.add(actor)
    if (users.size === 0) delete target.reactions[emoji]
    else target.reactions[emoji] = [...users]
    msgs[idx] = target
    await saveChatMessages(roomId, msgs, event)
    return { ok: true, messages: msgs }
  }

  if (action === 'delete') {
    const messageId = String(body?.messageId || '').trim()
    const msgs = await readChatMessages(roomId, event)
    const actorRole = getEffectiveRole(account)
    const next = msgs.filter((m) => {
      if (m?.id !== messageId) return true
      return m.author !== actor && actorRole !== 'creator'
    })
    await saveChatMessages(roomId, next, event)
    return { ok: true, messages: next }
  }

  const rawText = String(body?.text || '').trim().slice(0, 1000)
  const rawShare = body?.animeShare && typeof body.animeShare === 'object' ? body.animeShare : null
  const animeShare = rawShare && rawShare.title ? {
    title: String(rawShare.title).trim().slice(0, 100),
    url: String(rawShare.url || '').startsWith('/') ? String(rawShare.url).slice(0, 160) : '/home',
    note: String(rawShare.note || '').trim().slice(0, 80)
  } : null

  if (!rawText && !animeShare) {
    throw createError({ statusCode: 400, statusMessage: 'Write a message before sending.' })
  }

  const replyTo = body?.replyTo && typeof body.replyTo === 'object' && body.replyTo.id ? {
    id: String(body.replyTo.id).slice(0, 48),
    authorName: String(body.replyTo.authorName || '').slice(0, 40),
    text: String(body.replyTo.text || '').slice(0, 90)
  } : null

  const pub = toPublicUser(account)
  const msg = {
    id: createMessageId(),
    roomId,
    author: pub.username,
    authorName: pub.name,
    authorAvatar: pub.avatar?.large || '/avatar-fallback.svg',
    authorRole: pub.role,
    authorDecoration: pub.profile?.avatarDecoration || 'bunny-ears',
    text: rawText,
    replyTo,
    animeShare,
    reactions: {},
    createdAt: Date.now()
  }

  const messages = await appendChatMessage(roomId, msg, event)
  return { ok: true, message: msg, messages }
})
