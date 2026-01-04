import { useState, useEffect } from 'react'
import { fetchArticles, deleteArticle } from '@/lib/api'
import { AdminLayout } from '@/components/admin/AdminLayout'
import type { Article } from '@/types'

export default function AdminPage() {
  const [articles, setArticles] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState<string | null>(null)

  useEffect(() => {
    loadArticles()
  }, [])

  async function loadArticles() {
    setLoading(true)
    const data = await fetchArticles()
    setArticles(data)
    setLoading(false)
  }

  async function handleDelete(slug: string, title: string) {
    if (!confirm(`确定要删除文章 "${title}" 吗？此操作不可恢复。`)) {
      return
    }

    setDeleting(slug)
    try {
      await deleteArticle(slug)
      setArticles(articles.filter(a => a.slug !== slug))
    } catch (error) {
      alert('删除失败: ' + (error as Error).message)
    } finally {
      setDeleting(null)
    }
  }

  function formatDate(dateString: string) {
    return new Date(dateString).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-[var(--color-text-primary)]">文章管理</h1>
              <p className="text-[var(--color-text-muted)] mt-1">管理你的所有博客文章</p>
            </div>
            <a
              href="/admin/new"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white rounded-lg font-medium transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              新建文章
            </a>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-[var(--color-bg-secondary)] rounded-xl p-5 border border-[var(--color-border)]">
              <div className="text-3xl font-bold text-[var(--color-accent)]">{articles.length}</div>
              <div className="text-[var(--color-text-muted)] text-sm mt-1">总文章数</div>
            </div>
            <div className="bg-[var(--color-bg-secondary)] rounded-xl p-5 border border-[var(--color-border)]">
              <div className="text-3xl font-bold text-emerald-500">
                {articles.reduce((sum, a) => sum + (a.reading_time || 0), 0)}
              </div>
              <div className="text-[var(--color-text-muted)] text-sm mt-1">总阅读时间 (分钟)</div>
            </div>
            <div className="bg-[var(--color-bg-secondary)] rounded-xl p-5 border border-[var(--color-border)]">
              <div className="text-3xl font-bold text-amber-500">
                {new Set(articles.flatMap(a => a.tags || [])).size}
              </div>
              <div className="text-[var(--color-text-muted)] text-sm mt-1">标签数量</div>
            </div>
          </div>

          {/* Articles Table */}
          <div className="bg-[var(--color-bg-secondary)] rounded-xl border border-[var(--color-border)] overflow-hidden">
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-[var(--color-accent)] border-t-transparent"></div>
              </div>
            ) : articles.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-6xl mb-4">📝</div>
                <h3 className="text-xl font-medium text-[var(--color-text-primary)] mb-2">还没有文章</h3>
                <p className="text-[var(--color-text-muted)] mb-6">创建你的第一篇文章吧</p>
                <a
                  href="/admin/new"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white rounded-lg font-medium transition-colors"
                >
                  新建文章
                </a>
              </div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[var(--color-border)]">
                    <th className="text-left px-6 py-4 text-sm font-medium text-[var(--color-text-muted)]">文章</th>
                    <th className="text-left px-6 py-4 text-sm font-medium text-[var(--color-text-muted)]">标签</th>
                    <th className="text-left px-6 py-4 text-sm font-medium text-[var(--color-text-muted)]">发布时间</th>
                    <th className="text-right px-6 py-4 text-sm font-medium text-[var(--color-text-muted)]">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {articles.map((article) => (
                    <tr 
                      key={article.slug} 
                      className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-bg-tertiary)] transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          {article.cover_image && (
                            <img 
                              src={article.cover_image} 
                              alt="" 
                              className="w-16 h-12 object-cover rounded-lg"
                            />
                          )}
                          <div>
                            <h3 className="font-medium text-[var(--color-text-primary)] line-clamp-1">
                              {article.title}
                            </h3>
                            <p className="text-sm text-[var(--color-text-muted)] line-clamp-1 max-w-md">
                              {article.excerpt}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1">
                          {(article.tags || []).slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-0.5 text-xs rounded-full bg-[var(--color-accent-subtle)] text-[var(--color-accent)]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-[var(--color-text-muted)]">
                        {formatDate(article.published_at)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <a
                            href={`/articles/${article.slug}`}
                            target="_blank"
                            className="p-2 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-primary)] rounded-lg transition-colors"
                            title="查看"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                          </a>
                          <a
                            href={`/admin/edit/${article.slug}`}
                            className="p-2 text-[var(--color-text-muted)] hover:text-[var(--color-accent)] hover:bg-[var(--color-accent-subtle)] rounded-lg transition-colors"
                            title="编辑"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </a>
                          <button
                            onClick={() => handleDelete(article.slug, article.title)}
                            disabled={deleting === article.slug}
                            className="p-2 text-[var(--color-text-muted)] hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors disabled:opacity-50"
                            title="删除"
                          >
                            {deleting === article.slug ? (
                              <div className="w-4 h-4 animate-spin rounded-full border-2 border-red-500 border-t-transparent" />
                            ) : (
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
