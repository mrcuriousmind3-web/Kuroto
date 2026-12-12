const ATSU_BASE = 'https://atsu.moe'
const ATSU_CDN = 'https://cdn.atsu.moe'
const MD_BASE = 'https://api.mangadex.org'
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'

const atsuHeaders = {
  'User-Agent': UA,
  'Accept': 'application/json, text/plain, */*',
  'Referer': `${ATSU_BASE}/`
}

const mdHeaders = {
  'User-Agent': 'Kuroto/1.0',
  'Accept': 'application/json'
}

export function normalizeAtsuImage(path, cdnPreferred = false) {
  if (!path) return ''
  if (/^https?:\/\//i.test(path)) return path
  const clean = path.startsWith('/') ? path : `/${path}`
  const withStatic = clean.startsWith('/static/') ? clean : `/static${clean}`
  return `${cdnPreferred ? ATSU_CDN : ATSU_BASE}${withStatic}`
}

function mapTypesenseItem(doc) {
  if (!doc?.id) return null
  const poster = doc.poster || doc.posterMedium || doc.posterSmall || ''
  return {
    id: doc.id,
    slug: doc.id,
    title: doc.title || doc.englishTitle || 'Untitled',
    cover: normalizeAtsuImage(poster, false),
    banner: '',
    type: doc.type || doc.medium || 'Manga',
    isAdult: Boolean(doc.isAdult),
    status: doc.status || '',
    year: doc.releaseYear || doc.year || null,
    synopsis: doc.synopsis || '',
    url: `/atsu/manga/${doc.id}/details`
  }
}

async function fetchAtsuTypesense(q = '*', sortBy = 'views:desc', limit = 24, page = 1) {
  const qs = new URLSearchParams({
    q,
    filter_by: 'isAdult:false',
    limit: String(limit),
    page: String(page),
    query_by: 'title,englishTitle,otherNames,authors',
    include_fields: 'id,title,englishTitle,poster,posterMedium,posterSmall,type,medium,isAdult,status,year,releaseYear,synopsis,views,dateAdded'
  })
  if (sortBy) qs.set('sort_by', sortBy)
  const data = await $fetch(`${ATSU_BASE}/collections/manga/documents/search?${qs.toString()}`, {
    headers: atsuHeaders,
    signal: AbortSignal.timeout(8000)
  })
  const items = (data?.hits || []).map(h => mapTypesenseItem(h.document)).filter(Boolean)
  return { found: data?.found || items.length, items }
}

async function fetchMangaDexBrowse(orderKey = 'followedCount', limit = 16, query = '') {
  const qs = new URLSearchParams({
    limit: String(limit),
    'includes[]': 'cover_art',
    'contentRating[]': 'safe',
  })
  qs.append('contentRating[]', 'suggestive')
  if (query) qs.set('title', query)
  else qs.set(`order[${orderKey}]`, 'desc')
  const res = await $fetch(`${MD_BASE}/manga?${qs.toString()}`, {
    headers: mdHeaders,
    signal: AbortSignal.timeout(8000)
  })
  return (res?.data || []).map((m) => {
    const coverRel = m.relationships?.find(r => r.type === 'cover_art')
    const fileName = coverRel?.attributes?.fileName
    const title = m.attributes?.title?.en || Object.values(m.attributes?.title || {})[0] || 'Untitled'
    const cover = fileName ? `https://uploads.mangadex.org/covers/${m.id}/${fileName}.512.jpg` : ''
    return {
      id: m.id,
      slug: m.id,
      title,
      cover,
      type: m.attributes?.publicationDemographic || 'Manga',
      isAdult: false,
      status: m.attributes?.status || '',
      year: m.attributes?.year || null,
      url: `/atsu/manga/${m.id}/details`
    }
  })
}

export async function getMangaHome() {
  try {
    const [topViews, recentAdded, page2Popular] = await Promise.all([
      fetchAtsuTypesense('*', 'views:desc', 30, 1),
      fetchAtsuTypesense('*', 'dateAdded:desc', 36, 1),
      fetchAtsuTypesense('*', 'views:desc', 24, 2)
    ])

    const vItems = topViews.items
    const rItems = recentAdded.items
    const p2Items = page2Popular.items

    return {
      trending_carousel: { title: 'Trending Manga', items: vItems.slice(0, 10) },
      most_bookmarked: { title: 'Most Popular', items: vItems.slice(0, 10) },
      hot_updates: { title: 'Hot Updates', items: rItems.slice(0, 24) },
      recently_updated: { title: 'Recently Updated', items: rItems.slice(12, 36).length ? rItems.slice(12, 36) : rItems.slice(0, 24) },
      top_rated: { title: 'Top Ranked', items: vItems.slice(10, 30).concat(p2Items.slice(0, 4)) },
      popular: { title: 'All-Time Classics', items: p2Items.length ? p2Items : vItems },
      recently_added: { title: 'Recently Added', items: rItems.slice(0, 24) }
    }
  } catch {
    const [popularMd, updatedMd] = await Promise.all([
      fetchMangaDexBrowse('followedCount', 24),
      fetchMangaDexBrowse('latestUploadedChapter', 24)
    ])
    return {
      trending_carousel: { title: 'Trending Manga', items: popularMd.slice(0, 10) },
      most_bookmarked: { title: 'Most Popular', items: popularMd.slice(0, 10) },
      hot_updates: { title: 'Hot Updates', items: updatedMd },
      recently_updated: { title: 'Recently Updated', items: updatedMd },
      top_rated: { title: 'Top Ranked', items: popularMd },
      popular: { title: 'Popular', items: popularMd },
      recently_added: { title: 'Recently Added', items: updatedMd }
    }
  }
}

export async function searchManga(keyword, limit = 18) {
  const q = String(keyword || '').trim()
  if (!q) return { found: 0, items: [] }
  try {
    const res = await fetchAtsuTypesense(q, '', limit, 1)
    if (res.items.length) return res
  } catch {}
  const mdItems = await fetchMangaDexBrowse('followedCount', limit, q).catch(() => [])
  return { found: mdItems.length, items: mdItems }
}

const isUuid = (val) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(val || ''))

export async function getMangaDetails(mangaId) {
  if (isUuid(mangaId)) {
    const [meta, feed] = await Promise.all([
      $fetch(`${MD_BASE}/manga/${mangaId}?includes[]=cover_art&includes[]=author`, { headers: mdHeaders }),
      $fetch(`${MD_BASE}/manga/${mangaId}/feed?translatedLanguage[]=en&order[chapter]=desc&limit=500&includes[]=scanlation_group`, { headers: mdHeaders })
    ])
    const m = meta?.data
    const coverRel = m?.relationships?.find(r => r.type === 'cover_art')
    const cover = coverRel?.attributes?.fileName ? `https://uploads.mangadex.org/covers/${m.id}/${coverRel.attributes.fileName}.512.jpg` : ''
    const scanMap = new Map()
    const chapters = (feed?.data || [])
      .filter(c => (c.attributes?.pages || 0) > 0)
      .map(c => {
        const grp = c.relationships?.find(r => r.type === 'scanlation_group')
        const scanId = grp?.id || 'mangadex'
        const scanName = grp?.attributes?.name || 'MangaDex Scanlation'
        if (!scanMap.has(scanId)) scanMap.set(scanId, scanName)
        return {
          id: c.id,
          number: parseFloat(c.attributes?.chapter) || 0,
          title: c.attributes?.title || `Chapter ${c.attributes?.chapter || '?'}`,
          scanId,
          pageCount: c.attributes?.pages || 0,
          url: `/atsu/manga/${mangaId}/chapter/${c.id}/images`
        }
      })
    return {
      id: mangaId,
      title: m?.attributes?.title?.en || Object.values(m?.attributes?.title || {})[0] || 'Untitled',
      cover,
      banner: cover,
      type: 'Manga',
      status: m?.attributes?.status || '',
      synopsis: m?.attributes?.description?.en || '',
      genres: (m?.attributes?.tags || []).map(t => t.attributes?.name?.en).filter(Boolean),
      released: m?.attributes?.year || null,
      scanlators: Array.from(scanMap.values()),
      chapters,
      chapter_count: chapters.length,
      url: `https://mangadex.org/title/${mangaId}`
    }
  }

  const [detailsData, infoData] = await Promise.all([
    $fetch(`${ATSU_BASE}/api/manga/page?id=${encodeURIComponent(mangaId)}`, { headers: atsuHeaders, signal: AbortSignal.timeout(9000) }),
    $fetch(`${ATSU_BASE}/api/manga/info?mangaId=${encodeURIComponent(mangaId)}`, { headers: atsuHeaders, signal: AbortSignal.timeout(9000) })
  ])

  const mp = detailsData?.mangaPage || {}
  const coverPath = mp.poster?.image || mp.poster?.largeImage || mp.poster?.mediumImage || ''
  const bannerPath = mp.banner?.url || ''

  const chapters = (infoData?.chapters || []).map(chap => ({
    id: chap.id,
    number: chap.number,
    title: chap.title || '',
    scanId: chap.scanId || 'default',
    pageCount: chap.pageCount || 0,
    url: `/atsu/manga/${mangaId}/chapter/${chap.id}/images`
  }))

  return {
    id: mangaId,
    title: infoData?.title || mp.title || '',
    englishTitle: mp.englishTitle || '',
    type: infoData?.type || mp.type || 'Manga',
    status: mp.status || '',
    views: mp.views || '',
    released: mp.released || null,
    synopsis: mp.synopsis || '',
    genres: (mp.genres || []).map(g => (typeof g === 'string' ? g : g?.name)).filter(Boolean),
    tags: (mp.tags || []).map(t => (typeof t === 'string' ? t : t?.name)).filter(Boolean),
    authors: (mp.authors || []).map(a => (typeof a === 'string' ? a : a?.name)).filter(Boolean),
    cover: normalizeAtsuImage(coverPath, false),
    banner: normalizeAtsuImage(bannerPath, false),
    scanlators: (mp.scanlators || []).map(s => s?.name).filter(Boolean),
    chapters,
    chapter_count: chapters.length,
    url: `${ATSU_BASE}/title/${mangaId}`
  }
}

export async function getChapterImages(mangaId, chapterId) {
  if (isUuid(mangaId) || isUuid(chapterId)) {
    const ah = await $fetch(`${MD_BASE}/at-home/server/${encodeURIComponent(chapterId)}`, { headers: mdHeaders, signal: AbortSignal.timeout(10000) })
    const hash = ah?.chapter?.hash
    const baseUrl = ah?.baseUrl
    if (!hash || !baseUrl) return []
    return (ah.chapter.data || []).map(file => `${baseUrl}/data/${hash}/${file}`)
  }

  const data = await $fetch(`${ATSU_BASE}/api/read/chapter?mangaId=${encodeURIComponent(mangaId)}&chapterId=${encodeURIComponent(chapterId)}`, {
    headers: atsuHeaders,
    signal: AbortSignal.timeout(10000)
  })
  const rawPages = data?.readChapter?.pages || []
  return rawPages
    .map(p => p?.image)
    .filter(Boolean)
    .map(imgPath => {
      const targetUrl = normalizeAtsuImage(imgPath, true)
      return `/api/proxy?url=${encodeURIComponent(targetUrl)}&ref=${encodeURIComponent(`${ATSU_BASE}/`)}`
    })
}
