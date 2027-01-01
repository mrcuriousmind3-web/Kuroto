import { defineEventHandler, setResponseHeader } from 'h3'

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export default defineEventHandler(async (event) => {
  const baseUrl = String(process.env.KUROTO_PRIMARY_URL || 'https://kuroto.pages.dev').replace(/\/+$/, '')
  const today = new Date().toISOString().slice(0, 10)

  const staticRoutes = [
    { loc: '/', changefreq: 'daily', priority: '1.0' },
    { loc: '/home', changefreq: 'hourly', priority: '0.9' },
    { loc: '/search', changefreq: 'daily', priority: '0.8' },
    { loc: '/schedule', changefreq: 'daily', priority: '0.8' },
    { loc: '/manga', changefreq: 'daily', priority: '0.8' },
    { loc: '/chat', changefreq: 'daily', priority: '0.5' },
    { loc: '/profile', changefreq: 'weekly', priority: '0.5' },
    { loc: '/privacy', changefreq: 'monthly', priority: '0.3' },
    { loc: '/terms', changefreq: 'monthly', priority: '0.3' }
  ]

  const animeIds = new Set()
  try {
    const home = await $fetch('/api/home')
    const pools = [
      home?.trending?.day,
      home?.trending?.week,
      home?.latestUpdates,
      home?.topRated,
      home?.upcoming
    ]
    for (const pool of pools) {
      if (!Array.isArray(pool)) continue
      for (const item of pool) {
        if (item?.id && /^[0-9]+$/.test(String(item.id))) {
          animeIds.add(String(item.id))
        }
        if (animeIds.size >= 80) break
      }
      if (animeIds.size >= 80) break
    }
  } catch {}

  const urls = [
    ...staticRoutes.map(
      (r) =>
        `  <url>\n    <loc>${escapeXml(baseUrl + r.loc)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${r.changefreq}</changefreq>\n    <priority>${r.priority}</priority>\n  </url>`
    ),
    ...Array.from(animeIds).map(
      (id) =>
        `  <url>\n    <loc>${escapeXml(`${baseUrl}/anime/${id}`)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.7</priority>\n  </url>`
    )
  ]

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`

  setResponseHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=21600, s-maxage=21600')
  return xml
})
