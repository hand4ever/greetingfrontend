import { apiClient, unwrap } from './api'
import type { Filter, Echo, User, Sha256Response } from '@/types/demo'

// Service layer for the greeting backend /demo endpoints.
// Add new endpoint functions here; components never call HTTP directly
// (Constitution Principle II).

// GET /demo/search?tag=go&tag=web
export async function searchByTags(tags: string[]): Promise<Filter> {
  const res = await apiClient.get<ApiEnvelope<Filter>>('/demo/search', {
    params: { tag: tags },
  })
  return unwrap(res)
}

// GET /demo/err/debug/:str
export async function echoDebug(str: string): Promise<Echo> {
  const res = await apiClient.get<ApiEnvelope<Echo>>(
    `/demo/err/debug/${encodeURIComponent(str)}`,
  )
  return unwrap(res)
}

// GET /demo/user/phone (returns a fixed test user)
export async function getUserByPhone(): Promise<User> {
  const res = await apiClient.get<ApiEnvelope<User>>('/demo/user/phone')
  return unwrap(res)
}

// GET /demo/sha256?text=...
export async function computeSha256(text: string): Promise<Sha256Response> {
  const res = await apiClient.get<ApiEnvelope<Sha256Response>>('/demo/sha256', {
    params: { text },
  })
  return unwrap(res)
}
