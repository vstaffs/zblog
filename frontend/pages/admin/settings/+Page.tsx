import { useState, useEffect } from 'react'
import { fetchSettings, updateSettings, type SiteConfig } from '@/lib/api'
import { AdminLayout } from '@/components/admin/AdminLayout'

export default function SettingsPage() {
  const [settings, setSettings] = useState<SiteConfig | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [activeTab, setActiveTab] = useState<'site' | 'about' | 'contact'>('site')

  useEffect(() => {
    loadSettings()
  }, [])

  async function loadSettings() {
    setLoading(true)
    const data = await fetchSettings()
    setSettings(data)
    setLoading(false)
  }

  async function handleSave() {
    if (!settings) return

    setSaving(true)
    setMessage(null)

    try {
      await updateSettings(settings)
      setMessage({ type: 'success', text: '设置已保存' })
      setTimeout(() => setMessage(null), 3000)
    } catch (error) {
      setMessage({ type: 'error', text: '保存失败: ' + (error as Error).message })
    } finally {
      setSaving(false)
    }
  }

  function updateField<K extends keyof SiteConfig>(field: K, value: SiteConfig[K]) {
    if (!settings) return
    setSettings({ ...settings, [field]: value })
  }

  const tabs = [
    { id: 'site' as const, label: '站点信息', icon: '🌐' },
    { id: 'about' as const, label: '关于我', icon: '👤' },
    { id: 'contact' as const, label: '联系方式', icon: '📧' },
  ]

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-[var(--color-text-primary)]">站点设置</h1>
            <p className="text-[var(--color-text-muted)] mt-1">管理你的博客站点信息和个人资料</p>
          </div>

          {/* Message */}
          {message && (
            <div
              className={`mb-6 p-4 rounded-lg ${
                message.type === 'success'
                  ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                  : 'bg-red-500/10 text-red-500 border border-red-500/20'
              }`}
            >
              {message.text}
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="animate-spin rounded-full h-8 w-8 border-2 border-[var(--color-accent)] border-t-transparent"></div>
            </div>
          ) : settings ? (
            <>
              {/* Tabs */}
              <div className="flex gap-2 mb-6 border-b border-[var(--color-border)]">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-3 text-sm font-medium transition-colors border-b-2 -mb-px ${
                      activeTab === tab.id
                        ? 'border-[var(--color-accent)] text-[var(--color-accent)]'
                        : 'border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]'
                    }`}
                  >
                    <span className="mr-2">{tab.icon}</span>
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              <div className="bg-[var(--color-bg-secondary)] rounded-xl border border-[var(--color-border)] p-6">
                {activeTab === 'site' && (
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                        站点标题
                      </label>
                      <input
                        type="text"
                        value={settings.site_title}
                        onChange={(e) => updateField('site_title', e.target.value)}
                        className="w-full px-4 py-3 bg-[var(--color-bg-primary)] border border-[var(--color-border)] rounded-lg text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent)]"
                        placeholder="我的博客"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                        站点描述
                      </label>
                      <textarea
                        value={settings.site_description}
                        onChange={(e) => updateField('site_description', e.target.value)}
                        rows={3}
                        className="w-full px-4 py-3 bg-[var(--color-bg-primary)] border border-[var(--color-border)] rounded-lg text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent)] resize-none"
                        placeholder="关于这个博客的简短描述"
                      />
                    </div>
                  </div>
                )}

                {activeTab === 'about' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                          名字
                        </label>
                        <input
                          type="text"
                          value={settings.author_name}
                          onChange={(e) => updateField('author_name', e.target.value)}
                          className="w-full px-4 py-3 bg-[var(--color-bg-primary)] border border-[var(--color-border)] rounded-lg text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent)]"
                          placeholder="你的名字"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                          头像 URL
                        </label>
                        <input
                          type="text"
                          value={settings.author_avatar}
                          onChange={(e) => updateField('author_avatar', e.target.value)}
                          className="w-full px-4 py-3 bg-[var(--color-bg-primary)] border border-[var(--color-border)] rounded-lg text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent)]"
                          placeholder="https://..."
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                        个人简介 (一句话)
                      </label>
                      <input
                        type="text"
                        value={settings.author_bio}
                        onChange={(e) => updateField('author_bio', e.target.value)}
                        className="w-full px-4 py-3 bg-[var(--color-bg-primary)] border border-[var(--color-border)] rounded-lg text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent)]"
                        placeholder="全栈工程师 / 开源爱好者"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                          位置
                        </label>
                        <input
                          type="text"
                          value={settings.author_location}
                          onChange={(e) => updateField('author_location', e.target.value)}
                          className="w-full px-4 py-3 bg-[var(--color-bg-primary)] border border-[var(--color-border)] rounded-lg text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent)]"
                          placeholder="中国 · 北京"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                          状态
                        </label>
                        <input
                          type="text"
                          value={settings.author_status}
                          onChange={(e) => updateField('author_status', e.target.value)}
                          className="w-full px-4 py-3 bg-[var(--color-bg-primary)] border border-[var(--color-border)] rounded-lg text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent)]"
                          placeholder="开放机会中"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                        关于我 (详细介绍)
                      </label>
                      <textarea
                        value={settings.about_content}
                        onChange={(e) => updateField('about_content', e.target.value)}
                        rows={8}
                        className="w-full px-4 py-3 bg-[var(--color-bg-primary)] border border-[var(--color-border)] rounded-lg text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent)] resize-none"
                        placeholder="详细介绍你自己..."
                      />
                      <p className="text-xs text-[var(--color-text-muted)] mt-2">
                        支持使用换行分段
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                        技能标签 (逗号分隔)
                      </label>
                      <input
                        type="text"
                        value={settings.skills.join(', ')}
                        onChange={(e) =>
                          updateField(
                            'skills',
                            e.target.value.split(',').map((s) => s.trim()).filter(Boolean)
                          )
                        }
                        className="w-full px-4 py-3 bg-[var(--color-bg-primary)] border border-[var(--color-border)] rounded-lg text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent)]"
                        placeholder="React, TypeScript, Go, ..."
                      />
                    </div>
                  </div>
                )}

                {activeTab === 'contact' && (
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                        📧 邮箱
                      </label>
                      <input
                        type="email"
                        value={settings.email}
                        onChange={(e) => updateField('email', e.target.value)}
                        className="w-full px-4 py-3 bg-[var(--color-bg-primary)] border border-[var(--color-border)] rounded-lg text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent)]"
                        placeholder="your@email.com"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                        GitHub URL
                      </label>
                      <input
                        type="url"
                        value={settings.github_url}
                        onChange={(e) => updateField('github_url', e.target.value)}
                        className="w-full px-4 py-3 bg-[var(--color-bg-primary)] border border-[var(--color-border)] rounded-lg text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent)]"
                        placeholder="https://github.com/username"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                        Twitter / X URL
                      </label>
                      <input
                        type="url"
                        value={settings.twitter_url}
                        onChange={(e) => updateField('twitter_url', e.target.value)}
                        className="w-full px-4 py-3 bg-[var(--color-bg-primary)] border border-[var(--color-border)] rounded-lg text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent)]"
                        placeholder="https://twitter.com/username"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                        LinkedIn URL
                      </label>
                      <input
                        type="url"
                        value={settings.linkedin_url}
                        onChange={(e) => updateField('linkedin_url', e.target.value)}
                        className="w-full px-4 py-3 bg-[var(--color-bg-primary)] border border-[var(--color-border)] rounded-lg text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent)]"
                        placeholder="https://linkedin.com/in/username"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Save Button */}
              <div className="flex justify-end mt-6">
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="px-6 py-3 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  {saving ? (
                    <>
                      <div className="w-4 h-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      保存中...
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      保存设置
                    </>
                  )}
                </button>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </AdminLayout>
  )
}

