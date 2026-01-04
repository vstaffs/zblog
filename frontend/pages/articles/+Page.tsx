import { Link } from '@/components/Link'
import { Calendar, Clock } from 'lucide-react'
import { Card, CardContent, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useData } from 'vike-react/useData'
import type { Article } from '@/types'

export default function Page() {
  const { articles } = useData<{ articles: Article[] }>()
  return (
    <div className="max-w-4xl mx-auto px-6 py-16">
      {/* Page Header */}
      <div className="mb-12 text-center">
        <h1 className="text-4xl md:text-5xl font-serif mb-4 opacity-0 animate-slide-up">
          文章
        </h1>
        <p className="text-[var(--color-text-secondary)] opacity-0 animate-slide-up animate-delay-100">
          思考、学习、分享
        </p>
      </div>

      {/* Articles List */}
      {!articles || articles.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-[var(--color-text-muted)]">暂无文章</p>
        </div>
      ) : (
        <div className="space-y-6">
          {articles.map((article, index) => (
            <Link
              key={article.id}
              href={`/articles/${article.slug}`}
              className="block group opacity-0 animate-slide-up"
              style={{ animationDelay: `${(index + 1) * 50}ms`, animationFillMode: 'forwards' }}
            >
              <Card className="overflow-hidden">
                <div className="flex flex-col md:flex-row">
                  {article.cover_image && (
                    <div className="md:w-64 h-48 md:h-auto overflow-hidden shrink-0">
                      <img
                        src={article.cover_image}
                        alt={article.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  )}
                  <div className="flex-1 p-6">
                    <div className="flex flex-wrap gap-2 mb-3">
                      {article.tags.map((tag) => (
                        <Badge key={tag} variant="secondary">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                    <CardTitle className="text-xl mb-3 group-hover:text-[var(--color-accent)] transition-colors">
                      {article.title}
                    </CardTitle>
                    <p className="text-[var(--color-text-secondary)] text-sm line-clamp-2 mb-4">
                      {article.excerpt}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-[var(--color-text-muted)]">
                      <span className="flex items-center gap-1">
                        <Calendar size={14} />
                        {new Date(article.published_at).toLocaleDateString('zh-CN')}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={14} />
                        {article.reading_time} 分钟阅读
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

