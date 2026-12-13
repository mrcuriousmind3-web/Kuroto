import {
  getSessionUsername,
  readAccount,
  writeAccount,
  writePerkGrant,
  validateCredentials,
  getEffectiveRole,
  sanitizeProfile,
  toPublicUser
} from '../../../utils/accountStore'

export default defineEventHandler(async (event) => {
  const callerUsername = getSessionUsername(event)
  if (!callerUsername) {
    throw createError({ statusCode: 401, statusMessage: 'Please sign in as the Creator first.' })
  }

  const caller = await readAccount(callerUsername, event)
  if (!caller || getEffectiveRole(caller) !== 'creator') {
    throw createError({ statusCode: 403, statusMessage: 'Only the Kuroto Creator can grant or revoke fellow developer perks.' })
  }

  const body = await readBody(event)
  const { targetUsername, role = 'dev', devTitle = '' } = body || {}

  const check = validateCredentials(targetUsername, '', false)
  if (!check.ok) {
    throw createError({ statusCode: 400, statusMessage: check.error })
  }

  const targetUser = check.username
  const cleanRole = ['dev', 'creator', 'member'].includes(String(role)) ? String(role) : 'dev'
  const cleanTitle = cleanRole === 'member'
    ? ''
    : (String(devTitle || '').trim().slice(0, 40) || (cleanRole === 'creator' ? 'Co-Creator' : 'Fellow Developer'))

  if (targetUser === caller.username && cleanRole !== 'creator') {
    throw createError({ statusCode: 400, statusMessage: 'You cannot revoke your own Creator status.' })
  }

  const grantTs = Date.now()
  const grant = await writePerkGrant({
    username: targetUser,
    role: cleanRole,
    devTitle: cleanTitle,
    grantedBy: caller.username,
    updatedAt: grantTs
  }, event)

  const targetAccount = await readAccount(targetUser, event)
  if (targetAccount) {
    await writeAccount({
      ...targetAccount,
      role: cleanRole,
      devTitle: cleanTitle,
      grantedBy: caller.username,
      grantedAt: grantTs,
      perkSyncedAt: grantTs,
      profile: sanitizeProfile(targetAccount.profile || {}, cleanRole)
    }, event)
  }

  const prevList = Array.isArray(caller.issuedGrants) ? caller.issuedGrants : []
  const filteredList = prevList.filter(item => item?.username !== targetUser)
  const nextList = cleanRole === 'member'
    ? filteredList
    : [
        { username: targetUser, role: cleanRole, devTitle: cleanTitle, grantedAt: grantTs },
        ...filteredList
      ].slice(0, 100)

  const updatedCaller = await writeAccount({
    ...caller,
    issuedGrants: nextList
  }, event)

  return {
    success: true,
    grant,
    targetExists: Boolean(targetAccount),
    issuedGrants: nextList,
    user: toPublicUser(updatedCaller)
  }
})
