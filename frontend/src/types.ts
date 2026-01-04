export interface Article {
  id: number
  slug: string
  title: string
  excerpt: string
  content: string
  cover_image: string
  tags: string[]
  reading_time: number
  published_at: string
  created_at: string
}

export interface Moment {
  id: number
  content: string
  user_id: number
  username: string
  created_at: string
  updated_at?: string
}

export interface MomentListItem {
  id: number
  content: string
  username: string
  created_at: string
}

