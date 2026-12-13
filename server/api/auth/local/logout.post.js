import { clearSessionCookie } from '../../../utils/accountStore'

export default defineEventHandler((event) => {
  clearSessionCookie(event)
  return { success: true }
})
