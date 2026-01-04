import { useData } from 'vike-react/useData'
import type { Article } from '@/types'

export default function Head() {
  const { article } = useData<{ article: Article | null }>()
  
  if (!article) {
    return <title>文章未找到 - Zero.blog</title>
  }

  return (
    <>
      <title>{article.title} - Zero.blog</title>
      <meta name="description" content={article.excerpt} />
      <meta property="og:title" content={article.title} />
      <meta property="og:description" content={article.excerpt} />
      <meta property="og:type" content="article" />
      {article.cover_image && <meta property="og:image" content={article.cover_image} />}
      <meta property="article:published_time" content={article.published_at} />
      {article.tags.map((tag) => (
        <meta key={tag} property="article:tag" content={tag} />
      ))}
    </>
  )
}

