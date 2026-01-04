import { useState, useEffect } from 'react'
import { usePageContext } from 'vike-react/usePageContext'
import { fetchArticle, updateArticle } from '@/lib/api'
import { AdminLayout } from '@/components/admin/AdminLayout'
import { ArticleEditor } from '@/components/admin/ArticleEditor'
import type { Article } from '@/types'

export default function EditArticlePage() {
  const pageContext = usePageContext()
  const slug = pageContext.routeParams?.slug as string

  const [article, setArticle] = useState<Article | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (slug) {
      fetchArticle(slug).then((data) => {
        setArticle(data)
        setLoading(false)
      })
    }
  }, [slug])

  async function handleSave(data: {
    slug: string
    title: string
    excerpt: string
    content: string
    cover_image: string
    tags: string[]
    reading_time: number
  }) {
    setSaving(true)
    setError(null)

    try {
      await updateArticle(slug, {
        ...data,
        published_at: article?.published_at || new Date().toISOString(),
      })
      window.location.href = '/admin'
    } catch (err) {
      setError((err as Error).message)
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <AdminLayout>
        <div className="p-8 flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-[var(--color-accent)] border-t-transparent"></div>
        </div>
      </AdminLayout>
    )
  }

  if (!article) {
    return (
      <AdminLayout>
        <div className="p-8">
          <div className="max-w-4xl mx-auto text-center py-20">
            <div className="text-6xl mb-4">😕</div>
            <h2 className="text-2xl font-bold text-[var(--color-text-primary)] mb-2">文章不存在</h2>
            <p className="text-[var(--color-text-muted)] mb-6">找不到该文章，可能已被删除</p>
            <a
              href="/admin"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white rounded-lg font-medium transition-colors"
            >
              返回文章列表
            </a>
          </div>
        </div>
      </AdminLayout>
    )
  }

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <a
              href="/admin"
              className="inline-flex items-center gap-2 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              返回文章列表
            </a>
            <h1 className="text-3xl font-bold text-[var(--color-text-primary)] mt-4">编辑文章</h1>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400">
              {error}
            </div>
          )}

          <ArticleEditor article={article} onSave={handleSave} saving={saving} />
        </div>
      </div>
    </AdminLayout>
  )
}
