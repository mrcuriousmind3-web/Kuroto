import queryAniList from '#server/utils/anilist'

const FALLBACK_IDS = [16498, 21, 5114, 1535, 11757, 113415, 20, 101922, 11061, 145064]

export default defineEventHandler(async () => {
  const randomPage = Math.floor(Math.random() * 12) + 1
  const query = `
    query ($page: Int) {
      Page(page: $page, perPage: 25) {
        media(type: ANIME, isAdult: false, averageScore_greater: 72, sort: POPULARITY_DESC) {
          id
          title {
            english
            romaji
            userPreferred
          }
          coverImage {
            large
          }
          episodes
          averageScore
          genres
        }
      }
    }
  `
  try {
    const res = await queryAniList(query, { page: randomPage })
    const list = (res?.Page?.media || []).filter(m => m && m.id)
    if (list.length > 0) {
      const picked = list[Math.floor(Math.random() * list.length)]
      return {
        id: picked.id,
        title: picked.title?.english || picked.title?.romaji || picked.title?.userPreferred || 'Anime',
        coverImage: picked.coverImage?.large || null,
        episodes: picked.episodes || null,
        averageScore: picked.averageScore || null,
        genres: picked.genres || []
      }
    }
  } catch {}

  const id = FALLBACK_IDS[Math.floor(Math.random() * FALLBACK_IDS.length)]
  return { id, title: 'Featured Anime', coverImage: null }
})
