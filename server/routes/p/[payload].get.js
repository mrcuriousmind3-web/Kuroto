import { handleProxyRequest } from '#server/utils/proxy'

export default defineEventHandler(async (event) => {
  const req = toWebRequest(event)
  return await handleProxyRequest(req)
})
