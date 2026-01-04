import type { PageContextServer } from 'vike/types'
import { fetchSettings } from '@/lib/api'

export async function data(pageContext: PageContextServer) {
  const settings = await fetchSettings()
  return { settings }
}

