import type { PageContextServer } from 'vike/types'
import { fetchMoments } from '@/lib/api'

export async function data(pageContext: PageContextServer) {
  const moments = await fetchMoments()
  return { moments }
}

