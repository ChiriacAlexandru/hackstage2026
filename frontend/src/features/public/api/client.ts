import { API_BASE_URL } from '@/config/app'

export class ApiError extends Error {
  status?: number
  fieldErrors?: Record<string, string>
  constructor(message: string, status?: number, fieldErrors?: Record<string, string>) {
    super(message)
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

/** Wrapper fetch pentru backend-ul real (folosit doar când VITE_USE_MOCK=false sau VITE_API_URL e setat). */
export async function http<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...init?.headers },
    ...init,
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new ApiError(body.message ?? 'Eroare de server', res.status, body.fieldErrors)
  }
  return res.json() as Promise<T>
}
