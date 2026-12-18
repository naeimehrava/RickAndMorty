import type { ApiErrorCode, ApiErrorResponse } from '../../shared/types/error'

export class ApiError extends Error {
  constructor(public code: ApiErrorCode, message: string, options?: ErrorOptions) {
    super(message, options)
    this.name = 'ApiError'
  }
}

const responses: Record<ApiErrorCode, { status: number; message: string }> = {
  INVALID_QUERY: { status: 400, message: 'Invalid request.' },
  NOT_FOUND: { status: 404, message: 'Character not found.' },
  RATE_LIMITED: { status: 429, message: 'Character data is busy. Try again soon.' },
  UPSTREAM_UNAVAILABLE: { status: 502, message: 'Character data is temporarily unavailable.' },
  UPSTREAM_TIMEOUT: { status: 504, message: 'Character data took too long to respond.' },
  NETWORK_ERROR: { status: 503, message: 'Character data is temporarily unavailable.' },
  INVALID_RESPONSE: { status: 502, message: 'Character data is temporarily unavailable.' },
  INTERNAL_ERROR: { status: 500, message: 'Something went wrong.' },
}

export function toHttpError(cause: unknown) {
  const code = cause instanceof ApiError ? cause.code : 'INTERNAL_ERROR'
  const { status, message } = responses[code]
  if (status >= 500 || code === 'RATE_LIMITED') console.error('Character API error:', cause)
  return createError({
    statusCode: status,
    statusMessage: message,
    data: { code, message } satisfies ApiErrorResponse,
  })
}
