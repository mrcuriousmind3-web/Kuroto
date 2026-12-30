import { defineEventHandler, sendRedirect, getRequestURL } from 'h3'
import { useRuntimeConfig } from '#imports'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const clientId = String(
    process.env.ANILIST_CLIENT_ID ||
    process.env.NUXT_PUBLIC_ANILIST_CLIENT_ID ||
    config.public.anilistClientId ||
    ''
  ).trim()

  const origin = getRequestURL(event).origin
  const redirectUri = String(
    process.env.ANILIST_REDIRECT_URI ||
    process.env.NUXT_PUBLIC_ANILIST_REDIRECT_URI ||
    config.public.anilistRedirectUri ||
    `${origin}/api/auth/anilist/callback`
  ).trim()

  if (!clientId) {
    return sendRedirect(event, '/callback?anilist_error=not_configured', 302)
  }

  const authUrl = `https://anilist.co/api/v2/oauth/authorize?client_id=${encodeURIComponent(clientId)}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code`
  return sendRedirect(event, authUrl, 302)
})
