import queryAniList from '#server/utils/anilist'

export default defineEventHandler(async (event) => {
  const urlParams = getQuery(event)

  const now = new Date()
  const dayOfWeek = now.getDay()
  const distanceToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek

  const monday = new Date(now)
  monday.setDate(now.getDate() + distanceToMonday)
  monday.setHours(0, 0, 0, 0)

  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)
  sunday.setHours(23, 59, 59, 999)

  const startTimestamp = urlParams.start ? parseInt(urlParams.start, 10) : Math.floor(monday.getTime() / 1000)
  const endTimestamp = urlParams.end ? parseInt(urlParams.end, 10) : Math.floor(sunday.getTime() / 1000)

  const graphQLQuery = `
    query (
      $page: Int,
      $perPage: Int,
      $start: Int,
      $end: Int
    ) {
      Page(page: $page, perPage: $perPage) {
        pageInfo {
          total
          currentPage
          lastPage
          hasNextPage
        }
        airingSchedules(
          airingAt_greater: $start
          airingAt_lesser: $end
          sort: TIME
        ) {
          id
          airingAt
          episode
          timeUntilAiring
          media {
            id
            format
            status
            description
            title {
              romaji
              english
              userPreferred
            }
            coverImage {
              large
            }
          }
        }
      }
    }
  `

  let allSchedules = []
  let currentPage = 1
  let hasNextPage = true

  try {
    while (hasNextPage) {
      const response = await queryAniList(graphQLQuery, {
        page: currentPage,
        perPage: 50,
        start: startTimestamp,
        end: endTimestamp
      })

      if (response?.errors) {
        throw createError({
          statusCode: 400,
          statusMessage: response.errors[0]?.message || 'AniList query validation failed.'
        })
      }

      const schedules = response?.Page?.airingSchedules || []
      allSchedules = [...allSchedules, ...schedules]

      hasNextPage = response?.Page?.pageInfo?.hasNextPage || false
      currentPage++
    }

    const stripHtml = (htmlString) => {
      if (!htmlString) return ''
      return htmlString.replace(/<\/?[^>]+(>|$)/g, '')
    }

    const sanitizedSchedules = allSchedules.map(item => {
      if (item.media && item.media.description) {
        item.media.description = stripHtml(item.media.description)
      }
      return item
    })

    return {
      success: true,
      schedules: sanitizedSchedules
    }
  } catch (error) {
    console.error('Critical Schedule API Break Down:', error.message)
    throw createError({
      statusCode: error.statusCode || 500,
      statusMessage: error.message || 'Schedule Engine Crash'
    })
  }
})
