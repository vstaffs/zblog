import type { Article, Moment, MomentListItem } from '@/types'

// 客户端使用相对路径，通过 nginx 代理到后端
// SSR 模式下使用环境变量或默认本地地址
const API_BASE = import.meta.env.SSR 
  ? (process.env.API_URL || 'http://localhost:8080')
  : ''  // 客户端使用相对路径，自动走 nginx 代理

// Auth Token Management
const TOKEN_KEY = 'blog_auth_token'

export function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem(TOKEN_KEY)
}

export function setAuthToken(token: string): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(TOKEN_KEY, token)
}

export function removeAuthToken(): void {
  if (typeof window === 'undefined') return
  localStorage.removeItem(TOKEN_KEY)
}

function getAuthHeaders(): HeadersInit {
  const token = getAuthToken()
  if (token) {
    return { 'Authorization': `Bearer ${token}` }
  }
  return {}
}

export async function fetchArticles(): Promise<Article[]> {
  try {
    const res = await fetch(`${API_BASE}/api/articles`)
    if (!res.ok) throw new Error('Failed to fetch articles')
    return await res.json()
  } catch (error) {
    console.error('Error fetching articles:', error)
    return []
  }
}

export async function fetchArticle(slug: string): Promise<Article | null> {
  try {
    const res = await fetch(`${API_BASE}/api/articles/${slug}`)
    if (!res.ok) return null
    return await res.json()
  } catch (error) {
    console.error('Error fetching article:', error)
    return null
  }
}

export async function fetchAllSlugs(): Promise<string[]> {
  const articles = await fetchArticles()
  return articles.map(a => a.slug)
}

// Admin API functions
export interface ArticleInput {
  slug: string
  title: string
  excerpt: string
  content: string
  cover_image?: string
  tags?: string[]
  reading_time?: number
  published_at?: string
}

export async function createArticle(data: ArticleInput): Promise<Article> {
  const res = await fetch(`${API_BASE}/api/admin/articles`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify(data),
  })
  if (!res.ok) {
    if (res.status === 401) throw new Error('请先登录')
    const error = await res.json()
    throw new Error(error.error || 'Failed to create article')
  }
  return res.json()
}

export async function updateArticle(slug: string, data: ArticleInput): Promise<Article> {
  const res = await fetch(`${API_BASE}/api/admin/articles/${slug}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify(data),
  })
  if (!res.ok) {
    if (res.status === 401) throw new Error('请先登录')
    const error = await res.json()
    throw new Error(error.error || 'Failed to update article')
  }
  return res.json()
}

export async function deleteArticle(slug: string): Promise<void> {
  const res = await fetch(`${API_BASE}/api/admin/articles/${slug}`, {
    method: 'DELETE',
    headers: { ...getAuthHeaders() },
  })
  if (!res.ok) {
    if (res.status === 401) throw new Error('请先登录')
    const error = await res.json()
    throw new Error(error.error || 'Failed to delete article')
  }
}

// Site Settings API
export interface SiteConfig {
  site_title: string
  site_description: string
  author_name: string
  author_bio: string
  author_avatar: string
  author_location: string
  author_status: string
  about_content: string
  skills: string[]
  github_url: string
  twitter_url: string
  email: string
  linkedin_url: string
}

export async function fetchSettings(): Promise<SiteConfig> {
  try {
    const res = await fetch(`${API_BASE}/api/settings`)
    if (!res.ok) throw new Error('Failed to fetch settings')
    return await res.json()
  } catch (error) {
    console.error('Error fetching settings:', error)
    // Return default settings
    return {
      site_title: 'Zero.blog',
      site_description: '个人技术博客',
      author_name: 'Zero',
      author_bio: '全栈工程师',
      author_avatar: '',
      author_location: '',
      author_status: '',
      about_content: '',
      skills: [],
      github_url: '',
      twitter_url: '',
      email: '',
      linkedin_url: '',
    }
  }
}

export async function updateSettings(data: Partial<SiteConfig>): Promise<SiteConfig> {
  const res = await fetch(`${API_BASE}/api/admin/settings`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify(data),
  })
  if (!res.ok) {
    if (res.status === 401) throw new Error('请先登录')
    const error = await res.json()
    throw new Error(error.error || 'Failed to update settings')
  }
  return res.json()
}

// Auth API
export interface LoginResponse {
  token: string
  expires_at: number
  user: {
    id: number
    username: string
    email: string
  }
}

export interface User {
  id: number
  username: string
  email: string
}

export async function login(username: string, password: string): Promise<LoginResponse> {
  const res = await fetch(`${API_BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  })
  if (!res.ok) {
    const error = await res.json()
    throw new Error(error.error || '登录失败')
  }
  const data = await res.json()
  setAuthToken(data.token)
  return data
}

export async function getCurrentUser(): Promise<User | null> {
  const token = getAuthToken()
  if (!token) return null
  
  try {
    const res = await fetch(`${API_BASE}/api/admin/me`, {
      headers: { ...getAuthHeaders() },
    })
    if (!res.ok) {
      if (res.status === 401) {
        removeAuthToken()
        return null
      }
      return null
    }
    return await res.json()
  } catch {
    return null
  }
}

export function logout(): void {
  removeAuthToken()
}

export async function changePassword(oldPassword: string, newPassword: string): Promise<void> {
  const res = await fetch(`${API_BASE}/api/admin/password`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify({ old_password: oldPassword, new_password: newPassword }),
  })
  if (!res.ok) {
    const error = await res.json()
    throw new Error(error.error || '修改密码失败')
  }
}

// Git Version Info
export interface GitInfo {
  branch: string
  commit: string
  commit_short: string
  tag: string
  commit_time: string
  build_time: string
}

export async function fetchVersion(): Promise<GitInfo | null> {
  try {
    const res = await fetch(`${API_BASE}/api/version`)
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  }
}

// Moments API (轻读)
export async function fetchMoments(): Promise<MomentListItem[]> {
  try {
    const res = await fetch(`${API_BASE}/api/moments`)
    if (!res.ok) throw new Error('Failed to fetch moments')
    return await res.json()
  } catch (error) {
    console.error('Error fetching moments:', error)
    return []
  }
}

export async function fetchMoment(id: number): Promise<Moment | null> {
  try {
    const res = await fetch(`${API_BASE}/api/moments/${id}`)
    if (!res.ok) return null
    return await res.json()
  } catch (error) {
    console.error('Error fetching moment:', error)
    return null
  }
}

export async function createMoment(content: string): Promise<Moment> {
  const res = await fetch(`${API_BASE}/api/admin/moments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify({ content }),
  })
  if (!res.ok) {
    if (res.status === 401) throw new Error('请先登录')
    const error = await res.json()
    throw new Error(error.error || 'Failed to create moment')
  }
  return res.json()
}

export async function updateMoment(id: number, content: string): Promise<Moment> {
  const res = await fetch(`${API_BASE}/api/admin/moments/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify({ content }),
  })
  if (!res.ok) {
    if (res.status === 401) throw new Error('请先登录')
    const error = await res.json()
    throw new Error(error.error || 'Failed to update moment')
  }
  return res.json()
}

export async function deleteMoment(id: number): Promise<void> {
  const res = await fetch(`${API_BASE}/api/admin/moments/${id}`, {
    method: 'DELETE',
    headers: { ...getAuthHeaders() },
  })
  if (!res.ok) {
    if (res.status === 401) throw new Error('请先登录')
    const error = await res.json()
    throw new Error(error.error || 'Failed to delete moment')
  }
}

