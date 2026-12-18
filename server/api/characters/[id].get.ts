import { getCharacter } from '../../stores/character-store'
import { ApiError, toHttpError } from '../../utils/api-error'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id') ?? ''
  try {
    if (!/^[1-9]\d*$/.test(id)) throw new ApiError('NOT_FOUND', 'Character not found')
    const detail = await getCharacter(id)
    if (!detail) throw new ApiError('NOT_FOUND', 'Character not found')
    setHeader(event, 'Cache-Control', 'public, max-age=0, must-revalidate')
    setHeader(event, 'Netlify-CDN-Cache-Control', 'public, durable, max-age=300, stale-while-revalidate=1800')
    return detail
  } catch (cause) {
    setHeader(event, 'Cache-Control', 'no-store')
    setHeader(event, 'Netlify-CDN-Cache-Control', 'no-store')
    throw toHttpError(cause)
  }
})
