const UPSTREAM_ORIGIN = 'https://kuroto.mrcuriousmind3.workers.dev'

function rewriteSetCookie(cookieStr, currentOrigin) {
  return String(cookieStr || '')
    .replace(/;\s*domain=[^;]*/gi, '')
    .replace(/;\s*secure/gi, currentOrigin.startsWith('http://localhost') ? '' : '; Secure')
}

function buildUpstreamHeaders(request) {
  const headers = new Headers()
  const forwardList = [
    'accept',
    'accept-language',
    'authorization',
    'content-type',
    'cookie',
    'if-modified-since',
    'if-none-match',
    'if-range',
    'range',
    'user-agent',
    'x-proxy-token',
    'x-requested-with'
  ]
  for (const name of forwardList) {
    const val = request.headers.get(name)
    if (val) headers.set(name, val)
  }
  const origOrigin = request.headers.get('origin')
  if (origOrigin && origOrigin.includes('.workers.dev')) {
    headers.set('origin', UPSTREAM_ORIGIN)
  }
  const origRef = request.headers.get('referer')
  if (origRef && origRef.includes('.workers.dev')) {
    headers.set('referer', origRef.replace(/^https?:\/\/[^/]+/i, UPSTREAM_ORIGIN))
  } else {
    headers.set('referer', `${UPSTREAM_ORIGIN}/`)
  }
  headers.set('x-kuroto-mirror', 'cloudflare-workers-backup')
  return headers
}

export default {
  async fetch(request, env) {
    const reqUrl = new URL(request.url)
    const mirrorOrigin = reqUrl.origin

    if (reqUrl.pathname === '/api/health' && (request.method === 'GET' || request.method === 'HEAD')) {
      try {
        const upRes = await fetch(`${UPSTREAM_ORIGIN}/api/health`, {
          headers: { accept: 'application/json' }
        })
        const base = await upRes.json().catch(() => ({ ok: true, status: 'healthy' }))
        return new Response(
          JSON.stringify({
            ...base,
            platform: 'cloudflare-workers-backup',
            mirrorOrigin,
            primaryOrigin: UPSTREAM_ORIGIN,
            kvBound: Boolean(env.KUROTO_ACCOUNTS),
            edgeColo: request.cf?.colo || 'edge'
          }),
          {
            status: upRes.status || 200,
            headers: {
              'content-type': 'application/json; charset=utf-8',
              'cache-control': 'no-store',
              'access-control-allow-origin': '*'
            }
          }
        )
      } catch {
        return new Response(
          JSON.stringify({
            ok: true,
            status: 'healthy',
            app: 'Kuroto',
            platform: 'cloudflare-workers-backup',
            mirrorOrigin,
            primaryOrigin: UPSTREAM_ORIGIN,
            kvBound: Boolean(env.KUROTO_ACCOUNTS)
          }),
          {
            status: 200,
            headers: {
              'content-type': 'application/json; charset=utf-8',
              'cache-control': 'no-store',
              'access-control-allow-origin': '*'
            }
          }
        )
      }
    }

    const upstreamUrl = `${UPSTREAM_ORIGIN}${reqUrl.pathname}${reqUrl.search}`
    const method = request.method.toUpperCase()
    const hasBody = method !== 'GET' && method !== 'HEAD'

    const upstreamRes = await fetch(upstreamUrl, {
      method,
      headers: buildUpstreamHeaders(request),
      body: hasBody ? request.body : undefined,
      redirect: 'manual'
    })

    const outHeaders = new Headers(upstreamRes.headers)
    outHeaders.delete('set-cookie')
    outHeaders.delete('content-security-policy')

    const cookies =
      typeof upstreamRes.headers.getSetCookie === 'function'
        ? upstreamRes.headers.getSetCookie()
        : (upstreamRes.headers.get('set-cookie') ? [upstreamRes.headers.get('set-cookie')] : [])

    for (const cookie of cookies) {
      outHeaders.append('set-cookie', rewriteSetCookie(cookie, mirrorOrigin))
    }

    const loc = outHeaders.get('location')
    if (loc && loc.startsWith(UPSTREAM_ORIGIN)) {
      outHeaders.set('location', mirrorOrigin + loc.slice(UPSTREAM_ORIGIN.length))
    }

    const reqOrigin = request.headers.get('origin')
    if (reqOrigin && reqOrigin.includes('.workers.dev')) {
      outHeaders.set('access-control-allow-origin', reqOrigin)
      outHeaders.set('access-control-allow-credentials', 'true')
    }

    outHeaders.set('x-kuroto-mirror', 'cloudflare-workers-backup')

    return new Response(upstreamRes.body, {
      status: upstreamRes.status,
      statusText: upstreamRes.statusText,
      headers: outHeaders
    })
  }
}
