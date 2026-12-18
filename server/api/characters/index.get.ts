import { getCharacters } from '../../stores/character-store'
import { ApiError, toHttpError } from '../../utils/api-error'

export default defineEventHandler(async (event) => {
  const { name, page } = getQuery(event)

  try {
    if (name !== undefined && typeof name !== 'string') throw new ApiError('INVALID_QUERY', 'Invalid name')
    if (page !== undefined && (typeof page !== 'string' || !/^[1-9]\d*$/.test(page))) {
      throw new ApiError('INVALID_QUERY', 'Invalid page')
    }
    const term = (name ?? '').trim()
    const pageNumber = page === undefined ? 1 : Number(page)
    if (term.length > 100 || !Number.isSafeInteger(pageNumber)) throw new ApiError('INVALID_QUERY', 'Invalid query')
    const result = await getCharacters(term, pageNumber)
    setHeader(event, 'Cache-Control', 'public, max-age=0, must-revalidate')
    setHeader(event, 'Netlify-CDN-Cache-Control', 'public, durable, max-age=60, stale-while-revalidate=300')
    return result
  } catch (cause) {
    setHeader(event, 'Cache-Control', 'no-store')
    setHeader(event, 'Netlify-CDN-Cache-Control', 'no-store')
    throw toHttpError(cause)
  }
})
