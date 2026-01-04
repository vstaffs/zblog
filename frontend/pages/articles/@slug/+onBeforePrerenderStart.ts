import { fetchAllSlugs } from '@/lib/api'

export async function onBeforePrerenderStart() {
  const slugs = await fetchAllSlugs()
  return slugs.map(slug => `/articles/${slug}`)
}

