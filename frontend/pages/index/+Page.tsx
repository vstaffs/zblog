import { Link } from '@/components/Link'
import { ArrowRight, Code, Feather, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useData } from 'vike-react/useData'
import type { Article } from '@/types'

const skills = [
  { icon: Code, title: '全栈开发', description: 'React, Go, TypeScript' },
  { icon: Feather, title: '技术写作', description: '深入浅出，分享所学' },
  { icon: Sparkles, title: '开源贡献', description: '热爱开源社区' },
]

export default function Page() {
  const { articles } = useData<{ articles: Article[] }>()
  const featuredArticles = articles?.slice(0, 3) || []

  return (
    <>
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-accent)]/5 via-transparent to-transparent pointer-events-none" />
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-[var(--color-accent)]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-5xl mx-auto px-6 py-24 md:py-32">
          <div className="max-w-2xl mx-auto text-center">
            <div className="opacity-0 animate-fade-in">
              <Badge className="mb-6">👋 欢迎来到我的博客</Badge>
            </div>

            <h1 className="opacity-0 animate-slide-up animate-delay-100 text-4xl md:text-6xl font-serif font-medium leading-tight mb-6">
              探索技术的
              <span className="text-gradient">无限可能</span>
            </h1>

            <p className="opacity-0 animate-slide-up animate-delay-200 text-lg text-[var(--color-text-secondary)] mb-8 leading-relaxed">
              这里记录着我在软件开发旅程中的思考与实践。
              <br className="hidden sm:block" />
              从代码到架构，从工具到方法论，一起探索技术世界。
            </p>

            <div className="opacity-0 animate-slide-up animate-delay-300 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button asChild size="lg">
                <Link href="/articles">
                  开始阅读
                  <ArrowRight size={18} />
                </Link>
              </Button>
              <Button variant="secondary" size="lg" asChild>
                <Link href="/about">了解更多</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Skills Section */}
      <section className="max-w-5xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {skills.map((skill, index) => (
            <Card
              key={skill.title}
              className="opacity-0 animate-slide-up group"
              style={{ animationDelay: `${(index + 1) * 100}ms`, animationFillMode: 'forwards' }}
            >
              <CardContent className="p-6 flex items-start gap-4">
                <div className="p-3 rounded-xl bg-[var(--color-accent-subtle)] text-[var(--color-accent)] group-hover:scale-110 transition-transform duration-300">
                  <skill.icon size={24} />
                </div>
                <div>
                  <h3 className="font-medium text-[var(--color-text-primary)] mb-1">
                    {skill.title}
                  </h3>
                  <p className="text-sm text-[var(--color-text-muted)]">
                    {skill.description}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Featured Articles */}
      <section className="max-w-5xl mx-auto px-6 py-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl md:text-3xl font-serif">精选文章</h2>
          <Button variant="ghost" asChild>
            <Link href="/articles">
              查看全部
              <ArrowRight size={16} />
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredArticles.map((article, index) => (
            <Link
              key={article.id}
              href={`/articles/${article.slug}`}
              className="group opacity-0 animate-slide-up"
              style={{ animationDelay: `${(index + 1) * 100}ms`, animationFillMode: 'forwards' }}
            >
              <Card className="h-full overflow-hidden">
                {article.cover_image && (
                  <div className="h-48 overflow-hidden">
                    <img
                      src={article.cover_image}
                      alt={article.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                )}
                <CardHeader>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {article.tags.slice(0, 2).map((tag) => (
                      <Badge key={tag} variant="secondary">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  <CardTitle className="group-hover:text-[var(--color-accent)] transition-colors line-clamp-2">
                    {article.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-[var(--color-text-muted)] line-clamp-2">
                    {article.excerpt}
                  </p>
                  <div className="flex items-center gap-2 mt-4 text-xs text-[var(--color-text-muted)]">
                    <span>{article.reading_time} 分钟阅读</span>
                    <span>·</span>
                    <span>
                      {new Date(article.published_at).toLocaleDateString('zh-CN')}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </>
  )
}

