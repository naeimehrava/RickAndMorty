export type ApiErrorCode =
  | 'INVALID_QUERY'
  | 'NOT_FOUND'
  | 'RATE_LIMITED'
  | 'UPSTREAM_UNAVAILABLE'
  | 'UPSTREAM_TIMEOUT'
  | 'NETWORK_ERROR'
  | 'INVALID_RESPONSE'
  | 'INTERNAL_ERROR'

export interface ApiErrorResponse {
  code: ApiErrorCode
  message: string
}
