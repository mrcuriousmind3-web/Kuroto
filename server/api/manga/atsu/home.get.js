import { getMangaHome } from '#server/utils/manga'

export default defineCachedEventHandler(async () => {
  const start = Date.now()
  const data = await getMangaHome()
  return {
    success: true,
    took: Number(((Date.now() - start) / 1000).toFixed(2)),
    data
  }
}, {
  maxAge: 60 * 10,
  name: 'manga-atsu-home',
  getKey: () => 'home'
})
