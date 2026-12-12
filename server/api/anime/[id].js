import queryAniList from '#server/utils/anilist'

export default defineCachedEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')

  const query = `
    query ($id: Int) {
      Media(id: $id, type: ANIME) {
        id
        bannerImage
        coverImage {
          extraLarge
        }
        title {
          english
          romaji
          native
        }
        synonyms
        description
        genres
        format
        duration
        episodes
        status
        season
        seasonYear
        meanScore
        averageScore
        popularity
        nextAiringEpisode {
          airingAt
          episode
          timeUntilAiring
        }
        startDate {
          year
          month
          day
        }
        studios {
          edges {
            isMain
            node {
              id
              name
            }
          }
        }
        relations {
          edges {
            relationType
            node {
              id
              title {
                english
                romaji
                native
              }
              format
              coverImage {
                large
              }
            }
          }
        }
        recommendations(perPage: 5, sort: [RATING_DESC]) {
          nodes {
            mediaRecommendation {
              id
              format
              type
              averageScore
              coverImage {
                large
                extraLarge
              }
              title {
                english
                romaji
                native
              }
            }
          }
        }
      }
    }
  `

  const data = await queryAniList(query, { id: parseInt(id) })
  const media = data?.Media

  if (media && media.description) {
    media.description = media.description
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<[^>]*>/g, '')
      .trim()
  }

  return media
}, {
  maxAge: 60 * 30,
  name: 'anime-detail',
  getKey: (event) => getRouterParam(event, 'id')
})
