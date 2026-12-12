import { getMangaDetails } from '#server/utils/manga'

export default defineCachedEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const start = Date.now()
  const data = await getMangaDetails(String(id))
  return {
    success: true,
    took: Number(((Date.now() - start) / 1000).toFixed(2)),
    data
  }
}, {
  maxAge: 60 * 10,
  name: 'manga-atsu-details',
  getKey: (event) => String(getRouterParam(event, 'id') || '')
})
