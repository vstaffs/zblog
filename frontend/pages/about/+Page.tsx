import { Github, Twitter, Mail, MapPin, Briefcase, Linkedin } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useData } from 'vike-react/useData'
import type { SiteConfig } from '@/lib/api'

const timeline = [
  {
    year: '2024',
    title: '高级全栈工程师',
    company: 'Tech Company',
    description: '负责核心产品架构设计与开发',
  },
  {
    year: '2022',
    title: '全栈工程师',
    company: 'Startup Inc',
    description: '从零到一构建 SaaS 产品',
  },
  {
    year: '2020',
    title: '前端工程师',
    company: 'Web Agency',
    description: '负责多个大型 Web 应用开发',
  },
]

export default function Page() {
  const { settings } = useData<{ settings: SiteConfig }>()

  const socialLinks = [
    { href: settings.github_url, icon: Github, label: 'GitHub', show: !!settings.github_url },
    { href: settings.twitter_url, icon: Twitter, label: 'Twitter', show: !!settings.twitter_url },
    { href: settings.linkedin_url, icon: Linkedin, label: 'LinkedIn', show: !!settings.linkedin_url },
    { href: `mailto:${settings.email}`, icon: Mail, label: 'Email', show: !!settings.email },
  ].filter(link => link.show)

  const skills = settings.skills || []
  const aboutParagraphs = settings.about_content?.split('\n\n').filter(Boolean) || []
  const authorInitial = settings.author_name?.charAt(0) || 'Z'

  return (
    <div className="max-w-4xl mx-auto px-6 py-16">
      {/* Profile Section */}
      <section className="flex flex-col md:flex-row items-center md:items-start gap-8 mb-16">
        <div className="w-32 h-32 rounded-full bg-gradient-to-br from-[var(--color-accent)] to-pink-500 p-1 opacity-0 animate-slide-up shrink-0">
          {settings.author_avatar ? (
            <img
              src={settings.author_avatar}
              alt={settings.author_name}
              className="w-full h-full rounded-full object-cover"
            />
          ) : (
            <div className="w-full h-full rounded-full bg-[var(--color-bg-primary)] flex items-center justify-center text-4xl font-serif text-gradient">
              {authorInitial}
            </div>
          )}
        </div>

        <div className="text-center md:text-left">
          <h1 className="text-3xl md:text-4xl font-serif mb-2 opacity-0 animate-slide-up animate-delay-100">
            Hi, 我是 <span className="text-gradient">{settings.author_name || 'Zero'}</span>
          </h1>
          <p className="text-[var(--color-text-secondary)] text-lg mb-4 opacity-0 animate-slide-up animate-delay-200">
            {settings.author_bio || '全栈工程师'}
          </p>
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-sm text-[var(--color-text-muted)] opacity-0 animate-slide-up animate-delay-300">
            {settings.author_location && (
              <span className="flex items-center gap-1">
                <MapPin size={16} />
                {settings.author_location}
              </span>
            )}
            {settings.author_status && (
              <span className="flex items-center gap-1">
                <Briefcase size={16} />
                {settings.author_status}
              </span>
            )}
          </div>

          <div className="flex items-center justify-center md:justify-start gap-2 mt-6 opacity-0 animate-slide-up animate-delay-400">
            {socialLinks.map((link) => (
              <Button
                key={link.label}
                variant="secondary"
                size="icon"
                asChild
              >
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={link.label}
                >
                  <link.icon size={18} />
                </a>
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* About Text */}
      <section className="mb-16 opacity-0 animate-slide-up animate-delay-500" style={{ animationFillMode: 'forwards' }}>
        <h2 className="text-2xl font-serif mb-6">关于我</h2>
        <div className="prose prose-invert max-w-none">
          {aboutParagraphs.length > 0 ? (
            aboutParagraphs.map((paragraph, index) => (
              <p key={index} className="text-[var(--color-text-secondary)] leading-relaxed mb-4">
                {paragraph}
              </p>
            ))
          ) : (
            <p className="text-[var(--color-text-secondary)] leading-relaxed">
              暂无介绍
            </p>
          )}
        </div>
      </section>

      {/* Skills */}
      <section className="mb-16">
        <h2 className="text-2xl font-serif mb-6">技能</h2>
        <div className="flex flex-wrap gap-2">
          {skills.map((skill, index) => (
            <Badge
              key={skill}
              variant="secondary"
              className="text-sm py-1.5 px-3 opacity-0 animate-fade-in"
              style={{ animationDelay: `${index * 50}ms`, animationFillMode: 'forwards' }}
            >
              {skill}
            </Badge>
          ))}
        </div>
      </section>

      {/* Timeline */}
      <section>
        <h2 className="text-2xl font-serif mb-6">工作经历</h2>
        <div className="space-y-6">
          {timeline.map((item, index) => (
            <Card
              key={index}
              className="opacity-0 animate-slide-up"
              style={{ animationDelay: `${index * 100}ms`, animationFillMode: 'forwards' }}
            >
              <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mb-2">
                  <Badge variant="outline">{item.year}</Badge>
                  <h3 className="font-medium text-[var(--color-text-primary)]">
                    {item.title}
                  </h3>
                  <span className="text-[var(--color-text-muted)] text-sm">
                    @ {item.company}
                  </span>
                </div>
                <p className="text-[var(--color-text-secondary)] text-sm">
                  {item.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  )
}

