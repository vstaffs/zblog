import { useState, useEffect } from "react"
import { Github, Twitter, Mail, Linkedin, Settings, GitBranch, GitCommit, Tag, Clock } from "lucide-react"
import { Link } from "@/components/Link"
import { useData } from "vike-react/useData"
import { fetchVersion, type SiteConfig, type GitInfo } from "@/lib/api"

export function Footer() {
  const [gitInfo, setGitInfo] = useState<GitInfo | null>(null)

  // Fetch git info on client side
  useEffect(() => {
    fetchVersion().then(setGitInfo)
  }, [])

  // Try to get settings from page data, fallback to defaults
  let settings: SiteConfig | null = null
  try {
    const data = useData<{ settings?: SiteConfig }>()
    settings = data?.settings || null
  } catch {
    // Not in a page context with settings
  }

  const socialLinks = [
    { href: settings?.github_url || "https://github.com", icon: Github, label: "GitHub", show: true },
    { href: settings?.twitter_url || "https://twitter.com", icon: Twitter, label: "Twitter", show: true },
    { href: settings?.linkedin_url || "", icon: Linkedin, label: "LinkedIn", show: !!settings?.linkedin_url },
    { href: `mailto:${settings?.email || "hello@example.com"}`, icon: Mail, label: "Email", show: true },
  ].filter(link => link.show && link.href)

  const siteTitle = settings?.site_title || "Zero.blog"

  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-bg-secondary)]">
      <div className="max-w-5xl mx-auto px-6 py-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Copyright */}
          <div className="text-center md:text-left">
            <p className="text-sm text-[var(--color-text-muted)]">
              © {new Date().getFullYear()}{" "}
              <span className="text-gradient font-medium">{siteTitle}</span>
              . All rights reserved.
            </p>
            <p className="text-xs text-[var(--color-text-muted)] mt-1">
              Built with React & Go
            </p>
          </div>

          {/* Social Links */}
          <div className="flex items-center gap-4">
            {socialLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg text-[var(--color-text-muted)] hover:text-[var(--color-accent)] hover:bg-[var(--color-accent-subtle)] transition-all duration-200"
                aria-label={link.label}
              >
                <link.icon size={20} />
              </a>
            ))}
            {/* Admin Entry */}
            <Link
              href="/admin"
              className="p-2 rounded-lg text-[var(--color-text-muted)] hover:text-[var(--color-accent)] hover:bg-[var(--color-accent-subtle)] transition-all duration-200"
              aria-label="管理后台"
            >
              <Settings size={20} />
            </Link>
          </div>
        </div>

        {/* Git Info */}
        {gitInfo && (
          <div className="mt-6 pt-6 border-t border-[var(--color-border)]">
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-[var(--color-text-muted)]">
              {gitInfo.branch && (
                <span className="flex items-center gap-1.5">
                  <GitBranch size={12} />
                  <span className="font-mono">{gitInfo.branch}</span>
                </span>
              )}
              {gitInfo.commit_short && (
                <span className="flex items-center gap-1.5">
                  <GitCommit size={12} />
                  <span className="font-mono">{gitInfo.commit_short}</span>
                </span>
              )}
              {gitInfo.tag && gitInfo.tag !== gitInfo.commit_short && (
                <span className="flex items-center gap-1.5">
                  <Tag size={12} />
                  <span className="font-mono">{gitInfo.tag}</span>
                </span>
              )}
              {gitInfo.commit_time && (
                <span className="flex items-center gap-1.5">
                  <Clock size={12} />
                  <span>{gitInfo.commit_time}</span>
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </footer>
  )
}

