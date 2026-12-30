import { defineEventHandler, getQuery, getRequestURL, sendRedirect, setCookie } from 'h3'
import { useRuntimeConfig } from '#imports'
import { syncAniListToKurotoAccount } from '../../../utils/anilistAccount'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const code = String(query?.code || '').trim()
  const oauthError = String(query?.error || '').trim()

  if (oauthError) {
    return sendRedirect(event, `/callback?anilist_error=${encodeURIComponent(oauthError)}`, 302)
  }

  if (!code) {
    return sendRedirect(event, '/callback?anilist_error=missing_code', 302)
  }

  const config = useRuntimeConfig()
  const clientId = String(
    process.env.ANILIST_CLIENT_ID ||
    process.env.NUXT_PUBLIC_ANILIST_CLIENT_ID ||
    config.public.anilistClientId ||
    ''
  ).trim()
  const clientSecret = String(
    process.env.ANILIST_CLIENT_SECRET ||
    config.anilistClientSecret ||
    ''
  ).trim()
  const origin = getRequestURL(event).origin
  const redirectUri = String(
    process.env.ANILIST_REDIRECT_URI ||
    process.env.NUXT_PUBLIC_ANILIST_REDIRECT_URI ||
    config.public.anilistRedirectUri ||
    `${origin}/api/auth/anilist/callback`
  ).trim()

  if (!clientId || !clientSecret) {
    return sendRedirect(event, '/callback?anilist_error=not_configured', 302)
  }

  try {
    const tokenRes = await fetch('https://anilist.co/api/v2/oauth/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify({
        grant_type: 'authorization_code',
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        code
      })
    })

    const data = await tokenRes.json().catch(() => ({}))
    const accessToken = data?.access_token
    if (!tokenRes.ok || !accessToken) {
      return sendRedirect(event, '/callback?anilist_error=token_exchange_failed', 302)
    }

    setCookie(event, 'anilist_token', accessToken, {
      httpOnly: false,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: Math.min(Number(data?.expires_in || 60 * 60 * 24 * 30), 60 * 60 * 24 * 365)
    })

    // Auto-connect/create a matching Kuroto account with the same AniList profile color
    try {
      await syncAniListToKurotoAccount(accessToken, event)
    } catch (err) {
      console.warn('[anilist callback] auto-link failed:', err?.message || err)
    }

    return sendRedirect(event, '/profile?anilist=connected', 302)
  } catch {
    return sendRedirect(event, '/callback?anilist_error=network_error', 302)
  }
})
