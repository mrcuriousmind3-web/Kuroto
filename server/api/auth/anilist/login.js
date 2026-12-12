import { defineEventHandler, sendRedirect, createError, getRequestURL } from 'h3'
import { useRuntimeConfig } from '#imports'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const clientId = config.public.anilistClientId
  const redirectUri = config.public.anilistRedirectUri || `${getRequestURL(event).origin}/callback`

  if (!clientId) {
    throw createError({
      statusCode: 400,
      statusMessage: 'AniList OAuth is optional and not configured on this server. Your Kuroto library works locally in browser storage.'
    })
  }

  const authUrl = `https://anilist.co/api/v2/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code`

  return sendRedirect(event, authUrl, 302)
})
