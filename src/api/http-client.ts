import { isMockApiEnabled } from '@/config/runtime'
import { mockRequest } from './mock-api'

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '/api/v1').replace(/\/$/, '')

interface ErrorPayload {
  error?: string
}

interface AuthorizationConfig {
  getAccessToken: () => string | null
  onUnauthorized?: (reason?: string) => void
}

let authorizationConfig: AuthorizationConfig | null = null

export function configureAuthorization(config: AuthorizationConfig | null): void {
  authorizationConfig = config
}

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (isMockApiEnabled) {
    return mockRequest<T>(path, init)
  }

  const headers = new Headers(init.headers)
  headers.set('Accept', 'application/json')

  if (init.body !== undefined) {
    headers.set('Content-Type', 'application/json')
  }

  const accessToken = authorizationConfig?.getAccessToken()
  if (accessToken) {
    headers.set('Authorization', `Bearer ${accessToken}`)
  }

  const response = await fetch(`${API_BASE_URL}${path}`, { ...init, headers })

  if (!response.ok) {
    const payload = await readJson<ErrorPayload>(response)
    if (response.status === 401) {
      authorizationConfig?.onUnauthorized?.(payload?.error)
    }
    throw new ApiError(response.status, payload?.error ?? `Request failed (${response.status})`)
  }

  if (response.status === 204) {
    return undefined as T
  }

  const payload = await readJson<T>(response)
  if (payload === undefined) {
    throw new ApiError(response.status, 'The server returned an empty response')
  }

  return payload
}

export function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback
}

async function readJson<T>(response: Response): Promise<T | undefined> {
  const contentType = response.headers.get('content-type')
  if (!contentType?.includes('application/json')) {
    return undefined
  }

  return response.json() as Promise<T>
}
