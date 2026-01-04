import { useState } from 'react'
import { createArticle } from '@/lib/api'
import { AdminLayout } from '@/components/admin/AdminLayout'
import { ArticleEditor } from '@/components/admin/ArticleEditor'

export default function NewArticlePage() {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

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
      await createArticle({
        ...data,
        published_at: new Date().toISOString(),
      })
      window.location.href = '/admin'
    } catch (err) {
      setError((err as Error).message)
      setSaving(false)
    }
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
            <h1 className="text-3xl font-bold text-[var(--color-text-primary)] mt-4">新建文章</h1>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400">
              {error}
            </div>
          )}

          <ArticleEditor onSave={handleSave} saving={saving} />
        </div>
      </div>
    </AdminLayout>
  )
}
