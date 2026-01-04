import { useState, useEffect } from 'react'
import type { Article } from '@/types'

interface ArticleEditorProps {
  article?: Article | null
  onSave: (data: {
    slug: string
    title: string
    excerpt: string
    content: string
    cover_image: string
    tags: string[]
    reading_time: number
  }) => void
  saving: boolean
}

export function ArticleEditor({ article, onSave, saving }: ArticleEditorProps) {
  const [slug, setSlug] = useState('')
  const [title, setTitle] = useState('')
  const [excerpt, setExcerpt] = useState('')
  const [content, setContent] = useState('')
  const [coverImage, setCoverImage] = useState('')
  const [tagsInput, setTagsInput] = useState('')
  const [readingTime, setReadingTime] = useState(5)
  const [previewMode, setPreviewMode] = useState(false)

  useEffect(() => {
    if (article) {
      setSlug(article.slug)
      setTitle(article.title)
      setExcerpt(article.excerpt)
      setContent(article.content)
      setCoverImage(article.cover_image || '')
      setTagsInput((article.tags || []).join(', '))
      setReadingTime(article.reading_time || 5)
    }
  }, [article])

  // Auto-generate slug from title
  function generateSlug(text: string): string {
    return text
      .toLowerCase()
      .replace(/[^\w\s\u4e00-\u9fa5-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60)
  }

  function handleTitleChange(value: string) {
    setTitle(value)
    if (!article) {
      setSlug(generateSlug(value))
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    
    const tags = tagsInput
      .split(',')
      .map(t => t.trim())
      .filter(Boolean)

    onSave({
      slug,
      title,
      excerpt,
      content,
      cover_image: coverImage,
      tags,
      reading_time: readingTime,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Title */}
      <div>
        <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
          标题 <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => handleTitleChange(e.target.value)}
          required
          placeholder="输入文章标题..."
          className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-lg text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-accent)] focus:ring-1 focus:ring-[var(--color-accent)] transition-colors"
        />
      </div>

      {/* Slug */}
      <div>
        <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
          URL 标识 (Slug) <span className="text-red-400">*</span>
        </label>
        <div className="flex items-center gap-2">
          <span className="text-[var(--color-text-muted)]">/articles/</span>
          <input
            type="text"
            value={slug}
            onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))}
            required
            placeholder="article-url-slug"
            className="flex-1 px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-lg text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-accent)] focus:ring-1 focus:ring-[var(--color-accent)] transition-colors font-mono text-sm"
          />
        </div>
      </div>

      {/* Excerpt */}
      <div>
        <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
          摘要 <span className="text-red-400">*</span>
        </label>
        <textarea
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          required
          rows={2}
          placeholder="简短的文章描述..."
          className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-lg text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-accent)] focus:ring-1 focus:ring-[var(--color-accent)] transition-colors resize-none"
        />
      </div>

      {/* Cover Image */}
      <div>
        <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
          封面图片 URL
        </label>
        <input
          type="url"
          value={coverImage}
          onChange={(e) => setCoverImage(e.target.value)}
          placeholder="https://example.com/image.jpg"
          className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-lg text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-accent)] focus:ring-1 focus:ring-[var(--color-accent)] transition-colors"
        />
        {coverImage && (
          <div className="mt-3">
            <img
              src={coverImage}
              alt="Cover preview"
              className="max-h-40 rounded-lg object-cover"
              onError={(e) => (e.currentTarget.style.display = 'none')}
            />
          </div>
        )}
      </div>

      {/* Tags & Reading Time */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
            标签
          </label>
          <input
            type="text"
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            placeholder="React, TypeScript, 教程"
            className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-lg text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-accent)] focus:ring-1 focus:ring-[var(--color-accent)] transition-colors"
          />
          <p className="text-xs text-[var(--color-text-muted)] mt-1">用逗号分隔多个标签</p>
        </div>
        <div>
          <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
            阅读时间 (分钟)
          </label>
          <input
            type="number"
            value={readingTime}
            onChange={(e) => setReadingTime(parseInt(e.target.value) || 5)}
            min="1"
            max="120"
            className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-lg text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent)] focus:ring-1 focus:ring-[var(--color-accent)] transition-colors"
          />
        </div>
      </div>

      {/* Content */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-medium text-[var(--color-text-secondary)]">
            内容 (HTML) <span className="text-red-400">*</span>
          </label>
          <button
            type="button"
            onClick={() => setPreviewMode(!previewMode)}
            className="text-sm text-[var(--color-accent)] hover:text-[var(--color-accent-hover)] transition-colors"
          >
            {previewMode ? '编辑' : '预览'}
          </button>
        </div>
        
        {previewMode ? (
          <div
            className="w-full min-h-[400px] p-6 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-lg prose prose-invert max-w-none"
            dangerouslySetInnerHTML={{ __html: content }}
          />
        ) : (
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
            rows={16}
            placeholder="<p>文章内容，支持 HTML...</p>&#10;&#10;<h2>标题</h2>&#10;<p>段落内容</p>"
            className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-lg text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-accent)] focus:ring-1 focus:ring-[var(--color-accent)] transition-colors font-mono text-sm resize-y"
          />
        )}
        <p className="text-xs text-[var(--color-text-muted)] mt-1">
          支持 HTML 标签: &lt;p&gt;, &lt;h2&gt;, &lt;h3&gt;, &lt;ul&gt;, &lt;ol&gt;, &lt;li&gt;, &lt;blockquote&gt;, &lt;pre&gt;&lt;code&gt;, &lt;a&gt;, &lt;strong&gt;, &lt;em&gt; 等
        </p>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-4 pt-4 border-t border-[var(--color-border)]">
        <a
          href="/admin"
          className="px-5 py-2.5 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
        >
          取消
        </a>
        <button
          type="submit"
          disabled={saving || !title || !slug || !excerpt || !content}
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-colors"
        >
          {saving ? (
            <>
              <div className="w-4 h-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              保存中...
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              {article ? '更新文章' : '发布文章'}
            </>
          )}
        </button>
      </div>
    </form>
  )
}

