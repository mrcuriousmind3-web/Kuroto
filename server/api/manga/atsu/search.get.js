import { searchManga } from '#server/utils/manga'

export default defineEventHandler(async (event) => {
  const q = getQuery(event)
  const keyword = q.keyword || q.q || ''
  const limit = Math.min(48, Math.max(1, parseInt(String(q.limit || '18'), 10) || 18))
  const start = Date.now()
  const data = await searchManga(String(keyword), limit)
  return {
    success: true,
    took: Number(((Date.now() - start) / 1000).toFixed(2)),
    data
  }
})
