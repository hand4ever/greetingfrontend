// Domain models for the /demo endpoints of the greeting backend.
// Add new endpoint payloads here as the backend grows.

// GET /demo/search?tag=a&tag=b -> echoes the supplied tags.
export interface Filter {
  tag: string[]
}

// GET /demo/err/debug/:str -> echoes the path parameter.
export interface Echo {
  str: string
}

// GET /demo/user/phone -> fixed test user record.
export interface User {
  id: number
  phone: string
  name: string
  age: number
  created_at: string
  updated_at: string
}

// GET /demo/sha256?text=... -> SHA256 digest of the input.
export interface Sha256Response {
  input: string
  hash: string
}
