import { Link } from '@/components/Link'
import { ArrowLeft, Calendar, Clock, Share2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useData } from 'vike-react/useData'
import type { Article } from '@/types'

export default function Page() {
  const { article } = useData<{ article: Article | null }>()
  if (!article) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-16 text-center">
        <h1 className="text-2xl font-serif mb-4">文章未找到</h1>
        <p className="text-[var(--color-text-muted)] mb-6">
          抱歉，您请求的文章不存在或已被删除。
        </p>
        <Button asChild>
          <Link href="/articles">返回文章列表</Link>
        </Button>
      </div>
    )
  }

  const handleShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: article.title,
          text: article.excerpt,
          url: window.location.href,
        })
      } catch {
        // User cancelled share
      }
    } else if (typeof navigator !== 'undefined') {
      await navigator.clipboard.writeText(window.location.href)
      alert('链接已复制到剪贴板')
    }
  }

  return (
    <article className="max-w-3xl mx-auto px-6 py-16">
      {/* Back Button */}
      <Button
        variant="ghost"
        asChild
        className="mb-8 opacity-0 animate-fade-in"
      >
        <Link href="/articles">
          <ArrowLeft size={16} />
          返回文章列表
        </Link>
      </Button>

      {/* Article Header */}
      <header className="mb-12">
        <div className="flex flex-wrap gap-2 mb-4 opacity-0 animate-slide-up">
          {article.tags.map((tag) => (
            <Badge key={tag}>{tag}</Badge>
          ))}
        </div>

        <h1 className="text-3xl md:text-4xl lg:text-5xl font-serif leading-tight mb-6 opacity-0 animate-slide-up animate-delay-100">
          {article.title}
        </h1>

        <div className="flex flex-wrap items-center gap-4 text-sm text-[var(--color-text-muted)] opacity-0 animate-slide-up animate-delay-200">
          <span className="flex items-center gap-1">
            <Calendar size={16} />
            {new Date(article.published_at).toLocaleDateString('zh-CN', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </span>
          <span className="flex items-center gap-1">
            <Clock size={16} />
            {article.reading_time} 分钟阅读
          </span>
          <button
            onClick={handleShare}
            className="flex items-center gap-1 hover:text-[var(--color-accent)] transition-colors cursor-pointer"
          >
            <Share2 size={16} />
            分享
          </button>
        </div>
      </header>

      {/* Cover Image */}
      {article.cover_image && (
        <div className="mb-12 rounded-xl overflow-hidden opacity-0 animate-slide-up animate-delay-300">
          <img
            src={article.cover_image}
            alt={article.title}
            className="w-full h-auto"
          />
        </div>
      )}

      {/* Article Content */}
      <div
        className="prose prose-invert prose-lg max-w-none opacity-0 animate-slide-up animate-delay-400
          prose-headings:font-serif prose-headings:font-medium
          prose-h2:text-2xl prose-h2:mt-12 prose-h2:mb-4
          prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-3
          prose-p:text-[var(--color-text-secondary)] prose-p:leading-relaxed
          prose-a:text-[var(--color-accent)] prose-a:no-underline hover:prose-a:underline
          prose-code:text-[var(--color-accent)] prose-code:bg-[var(--color-bg-tertiary)] prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:font-mono prose-code:text-sm
          prose-pre:bg-[var(--color-bg-secondary)] prose-pre:border prose-pre:border-[var(--color-border)] prose-pre:rounded-xl
          prose-blockquote:border-l-[var(--color-accent)] prose-blockquote:text-[var(--color-text-muted)] prose-blockquote:italic
          prose-strong:text-[var(--color-text-primary)]
          prose-ul:text-[var(--color-text-secondary)]
          prose-ol:text-[var(--color-text-secondary)]
          prose-li:marker:text-[var(--color-accent)]"
        style={{ animationFillMode: 'forwards' }}
        dangerouslySetInnerHTML={{ __html: article.content }}
      />

      {/* Article Footer */}
      <footer className="mt-16 pt-8 border-t border-[var(--color-border)]">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {article.tags.map((tag) => (
              <Badge key={tag} variant="outline">
                #{tag}
              </Badge>
            ))}
          </div>
          <Button onClick={handleShare} variant="secondary">
            <Share2 size={16} />
            分享文章
          </Button>
        </div>
      </footer>
    </article>
  )
}

