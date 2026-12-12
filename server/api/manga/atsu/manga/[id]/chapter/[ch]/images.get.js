import { getChapterImages } from '#server/utils/manga'

export default defineCachedEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const ch = getRouterParam(event, 'ch')
  const start = Date.now()
  const data = await getChapterImages(String(id), String(ch))
  return {
    success: true,
    took: Number(((Date.now() - start) / 1000).toFixed(2)),
    data
  }
}, {
  maxAge: 60 * 15,
  name: 'manga-atsu-images',
  getKey: (event) => `${getRouterParam(event, 'id')}:${getRouterParam(event, 'ch')}`
})
