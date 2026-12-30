import { defineEventHandler, readBody, setCookie, createError } from 'h3'
import { syncAniListToKurotoAccount } from '../../../utils/anilistAccount'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const token = String(body?.token || '').trim()

  if (!token || token.length < 20) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Please paste a valid AniList access token.'
    })
  }

  try {
    const linked = await syncAniListToKurotoAccount(token, event)
    if (!linked?.viewer?.id) {
      throw createError({
        statusCode: 401,
        statusMessage: 'AniList rejected that token. Make sure it is copied completely and not expired.'
      })
    }

    setCookie(event, 'anilist_token', token, {
      httpOnly: false,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 365
    })

    return {
      success: true,
      user: linked.viewer,
      kurotoUser: linked.account,
      created: linked.created,
      themeColors: linked.themeColors
    }
  } catch (err) {
    if (err?.statusCode) throw err
    throw createError({
      statusCode: 502,
      statusMessage: 'Could not reach AniList to verify your token. Try again in a moment.'
    })
  }
})
