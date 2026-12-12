export default defineEventHandler(() => {
  return {
    status: 'ok',
    service: 'kuroto',
    apis: {
      animeMetadata: 'built-in (AniList GraphQL + AniZip + Jikan)',
      animeStreams: 'built-in (FlixCloud WASM/AES + self-hosted player + embed mirrors)',
      manga: 'built-in (Atsu.moe CDN + MangaDex fallback)',
      proxy: 'built-in (/api/proxy & /p/[payload])'
    },
    timestamp: new Date().toISOString()
  }
})
