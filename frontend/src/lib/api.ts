import type { Article } from '@/types'

const API_BASE = import.meta.env.SSR 
  ? (process.env.API_URL || 'http://localhost:8080')
  : ''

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
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) {
    const error = await res.json()
    throw new Error(error.error || 'Failed to create article')
  }
  return res.json()
}

export async function updateArticle(slug: string, data: ArticleInput): Promise<Article> {
  const res = await fetch(`${API_BASE}/api/admin/articles/${slug}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) {
    const error = await res.json()
    throw new Error(error.error || 'Failed to update article')
  }
  return res.json()
}

export async function deleteArticle(slug: string): Promise<void> {
  const res = await fetch(`${API_BASE}/api/admin/articles/${slug}`, {
    method: 'DELETE',
  })
  if (!res.ok) {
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
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) {
    const error = await res.json()
    throw new Error(error.error || 'Failed to update settings')
  }
  return res.json()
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

