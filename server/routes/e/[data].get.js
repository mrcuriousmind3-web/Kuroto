import { PLAYER_HTML } from '#server/utils/playerHtml'

export default defineEventHandler((event) => {
  setResponseHeader(event, 'Content-Type', 'text/html; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'no-store')
  return PLAYER_HTML.replace(/<\\\//g, '</')
})
