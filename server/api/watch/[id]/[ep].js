import { extractFlixcloud } from '#server/utils/flixcloud'

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'

function toBase64Url(obj) {
  const json = JSON.stringify(obj)
  const bytes = new TextEncoder().encode(json)
  let bin = ''
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i])
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

async function fetchAniSkipChapters(anilistId, ep) {
  try {
    const zip = await $fetch(`https://api.ani.zip/mappings?anilist_id=${anilistId}`, { signal: AbortSignal.timeout(3000) })
    const malId = zip?.mappings?.mal_id
    if (!malId) return {}
    const skipRes = await $fetch(`https://api.aniskip.com/v2/skip-times/${malId}/${ep}?types[]=op&types[]=ed&episodeLength=0`, { signal: AbortSignal.timeout(3000) })
    const results = skipRes?.results || []
    let intro = null
    let outro = null
    for (const r of results) {
      if (r.skipType === 'op' && r.interval) intro = { start: r.interval.startTime, end: r.interval.endTime, title: 'Opening' }
      if (r.skipType === 'ed' && r.interval) outro = { start: r.interval.startTime, end: r.interval.endTime, title: 'Ending' }
    }
    return { intro, outro }
  } catch {
    return {}
  }
}

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const ep = getRouterParam(event, 'ep')
  const config = useRuntimeConfig()
  const reqUrl = getRequestURL(event)
  const origin = reqUrl.origin

  // Optional external custom mapping API override
  if (config.public.flixCloudMapUrl) {
    try {
      const customData = await $fetch(`${config.public.flixCloudMapUrl}/${id}/${ep}`, { signal: AbortSignal.timeout(7000) })
      if (customData?.servers && typeof customData.servers === 'object' && !Array.isArray(customData.servers)) {
        return customData.servers
      }
    } catch {}
  }

  const out = {
    'h-sub': {},
    's-sub': {},
    'e-sub': {},
    'dub': {},
    'e-dub': {}
  }

  // Fetch FlixCloud embed server list from free open endpoints & AniSkip in parallel
  const [flixData, aniSkip] = await Promise.all([
    $fetch(`https://reanime.to/api/flix/${id}/${ep}`, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(8000) })
      .catch(() => $fetch(`https://reanime.cz/api/flix/${id}/${ep}`, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(8000) }))
      .catch(() => null),
    fetchAniSkipChapters(id, ep)
  ])

  const flixServers = Array.isArray(flixData?.servers) ? flixData.servers : []

  // Resolve FlixCloud HLS streams via built-in WASM/AES extractor into Kuroto's /e/<payload> player
  const resolved = await Promise.allSettled(
    flixServers.map(async (srv) => {
      if (!srv?.dataLink) return null
      const htmlRes = await fetch(srv.dataLink, {
        headers: { Referer: 'https://reanime.to/', 'User-Agent': UA },
        signal: AbortSignal.timeout(8000)
      })
      if (!htmlRes.ok) throw new Error(`HTTP ${htmlRes.status}`)
      const html = await htmlRes.text()
      const extracted = await extractFlixcloud(html, {
        headers: { 'User-Agent': UA },
        referer: 'https://flixcloud.cc/'
      })
      return { srv, extracted }
    })
  )

  for (const item of resolved) {
    if (item.status !== 'fulfilled' || !item.value) continue
    const { srv, extracted } = item.value
    const label = srv.serverName || 'HD-1'
    const type = String(srv.dataType || 'sub').toLowerCase()
    const isDub = type === 'dub'

    const proxyParams = new URLSearchParams({
      url: extracted.url,
      ref: 'https://flixcloud.cc/',
      unwrap: 'flixcloud-hd2'
    })
    if (extracted.playlist_key) proxyParams.set('playlist_key', extracted.playlist_key)
    const streamUrl = `/api/proxy?${proxyParams.toString()}`

    const subs = (extracted.subtitles || []).map((s) => ({
      url: s.url ? `/api/proxy?url=${encodeURIComponent(s.url)}&ref=${encodeURIComponent('https://flixcloud.cc/')}` : '',
      label: s.label || s.lang || 'English',
      lang: s.lang || 'en',
      default: /eng/i.test(s.label || s.lang || '')
    })).filter(s => s.url)

    const payload = toBase64Url({
      title: extracted.video_title || `Episode ${ep}`,
      ep: Number(ep),
      stream: streamUrl,
      subs,
      intro: extracted.intro_chapter || aniSkip.intro || null,
      outro: extracted.outro_chapter || aniSkip.outro || null,
      poster: null
    })

    const playerUrl = `/e/${payload}`
    if (isDub) {
      out.dub[label] = playerUrl
    } else if (srv.softsub || /soft/i.test(label)) {
      out['s-sub'][label] = playerUrl
    } else {
      out['h-sub'][label] = playerUrl
    }

    // Keep direct FlixCloud embed under fallback category too
    if (isDub) out['e-dub'][`FlixCloud (${label})`] = srv.dataLink
    else out['e-sub'][`FlixCloud (${label})`] = srv.dataLink
  }

  // Fallback direct embed mirrors (all verified free open-source/public AniList-ID embeds)
  out['e-sub']['MegaPlay'] = `https://megaplay.buzz/stream/ani/${id}/${ep}/sub`
  out['e-sub']['Ani.pm'] = `https://ani.pm/embed/ani/${id}/${ep}/sub`
  out['e-sub']['VidNest'] = `https://vidnest.fun/anime/${id}/${ep}/sub`
  out['e-sub']['VidLink'] = `https://vidlink.pro/anime/${id}/${ep}`
  out['e-sub']['TryEmbed'] = `https://tryembed.us.cc/embed/anime/${id}/${ep}/sub`

  out['e-dub']['MegaPlay'] = `https://megaplay.buzz/stream/ani/${id}/${ep}/dub`
  out['e-dub']['Ani.pm'] = `https://ani.pm/embed/ani/${id}/${ep}/dub`
  out['e-dub']['VidNest'] = `https://vidnest.fun/anime/${id}/${ep}/dub`
  out['e-dub']['TryEmbed'] = `https://tryembed.us.cc/embed/anime/${id}/${ep}/dub`

  // Only return non-empty categories so the watch page computes category tabs cleanly
  const clean = {}
  for (const [k, v] of Object.entries(out)) {
    if (v && Object.keys(v).length > 0) clean[k] = v
  }
  return clean
})
