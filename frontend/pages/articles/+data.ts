import type { PageContextServer } from 'vike/types'
import { fetchArticles } from '@/lib/api'

export async function data(pageContext: PageContextServer) {
  const articles = await fetchArticles()
  return { articles }
}

