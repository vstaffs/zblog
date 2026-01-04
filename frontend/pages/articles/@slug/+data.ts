import type { PageContextServer } from 'vike/types'
import { fetchArticle } from '@/lib/api'

export async function data(pageContext: PageContextServer) {
  const { slug } = pageContext.routeParams
  const article = await fetchArticle(slug)
  return { article }
}

