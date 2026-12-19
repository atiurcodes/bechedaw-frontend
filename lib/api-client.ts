import { authClient } from "@/lib/auth-client"

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ||
  "http://localhost:5000"

export interface ApiPaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface ApiSuccessResponse<T> {
  success: true
  message?: string
  data: T
  meta?: ApiPaginationMeta
}

export interface ApiFieldError {
  path?: string
  message: string
}

export class ApiError extends Error {
  status: number
  errors?: ApiFieldError[]

  constructor(message: string, status: number, errors?: ApiFieldError[]) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.errors = errors
  }
}

export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown
  requireAuth?: boolean
}

async function getBearerToken(): Promise<string | null> {
  try {
    const result = await authClient.token()
    if (result.data?.token) {
      return result.data.token
    }
    return null
  } catch {
    return null
  }
}

export async function apiFetch<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<ApiSuccessResponse<T>> {
  const { body, headers, requireAuth = false, ...rest } = options
  const normalizedPath = path.startsWith("/") ? path : `/${path}`
  const url = `${API_BASE_URL}${normalizedPath}`

  const requestHeaders = new Headers(headers)
  if (body !== undefined && !requestHeaders.has("Content-Type")) {
    requestHeaders.set("Content-Type", "application/json")
  }

  if (requireAuth) {
    const token = await getBearerToken()
    if (!token) {
      throw new ApiError("Authentication required. Please sign in.", 401)
    }
    requestHeaders.set("Authorization", `Bearer ${token}`)
  }

  const response = await fetch(url, {
    ...rest,
    headers: requestHeaders,
    credentials: "include",
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })

  let payload: Record<string, unknown> | null = null
  try {
    payload = (await response.json()) as Record<string, unknown>
  } catch {
    payload = null
  }

  if (!response.ok || payload?.success === false) {
    const message =
      (typeof payload?.message === "string" && payload.message) ||
      `Request failed with status ${response.status}`
    const errors = Array.isArray(payload?.errors)
      ? (payload.errors as ApiFieldError[])
      : undefined
    throw new ApiError(message, response.status, errors)
  }

  return payload as unknown as ApiSuccessResponse<T>
}
