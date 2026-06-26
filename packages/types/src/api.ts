export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  meta?: {
    total: number
    page: number
    pageSize: number
  }
}

export interface SearchParams {
  q?: string
  page?: number
  pageSize?: number
  sort?: string
  order?: 'asc' | 'desc'
}

export interface LoginRequest {
  username: string
  password: string
}

export interface LoginResponse {
  token: string
  user: {
    id: number
    username: string
    name: string
    role: string
  }
}
