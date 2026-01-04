import { useState, useEffect } from 'react'
import { MessageCircle, Send, Trash2, Edit2, X, Check, User } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useData } from 'vike-react/useData'
import { useAuth } from '@/hooks/useAuth'
import { createMoment, deleteMoment, updateMoment, fetchMoments } from '@/lib/api'
import type { MomentListItem } from '@/types'

function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffSec = Math.floor(diffMs / 1000)
  const diffMin = Math.floor(diffSec / 60)
  const diffHour = Math.floor(diffMin / 60)
  const diffDay = Math.floor(diffHour / 24)

  if (diffSec < 60) return '刚刚'
  if (diffMin < 60) return `${diffMin} 分钟前`
  if (diffHour < 24) return `${diffHour} 小时前`
  if (diffDay < 7) return `${diffDay} 天前`
  return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })
}

function MomentComposer({ onPost }: { onPost: (content: string) => Promise<void> }) {
  const [content, setContent] = useState('')
  const [isPosting, setIsPosting] = useState(false)
  const maxLength = 500

  const handleSubmit = async () => {
    if (!content.trim() || isPosting) return
    setIsPosting(true)
    try {
      await onPost(content.trim())
      setContent('')
    } finally {
      setIsPosting(false)
    }
  }

  return (
    <Card className="mb-6 overflow-hidden border-2 border-[var(--color-accent)]/20 bg-gradient-to-br from-[var(--color-accent)]/5 to-transparent">
      <CardContent className="p-4">
        <div className="flex gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent)]/60 flex items-center justify-center shrink-0">
            <User size={20} className="text-white" />
          </div>
          <div className="flex-1">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value.slice(0, maxLength))}
              placeholder="分享你的想法..."
              className="w-full bg-transparent border-none resize-none focus:outline-none text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] min-h-[80px]"
              rows={3}
            />
            <div className="flex items-center justify-between pt-3 border-t border-[var(--color-border)]">
              <span className={`text-xs ${content.length >= maxLength ? 'text-red-500' : 'text-[var(--color-text-muted)]'}`}>
                {content.length}/{maxLength}
              </span>
              <Button
                size="sm"
                onClick={handleSubmit}
                disabled={!content.trim() || isPosting}
                className="gap-1"
              >
                <Send size={14} />
                {isPosting ? '发送中...' : '发布'}
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function MomentItem({ 
  moment, 
  isOwner, 
  onDelete, 
  onUpdate 
}: { 
  moment: MomentListItem
  isOwner: boolean
  onDelete: (id: number) => Promise<void>
  onUpdate: (id: number, content: string) => Promise<void>
}) {
  const [isEditing, setIsEditing] = useState(false)
  const [editContent, setEditContent] = useState(moment.content)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const handleSave = async () => {
    if (!editContent.trim() || isSaving) return
    setIsSaving(true)
    try {
      await onUpdate(moment.id, editContent.trim())
      setIsEditing(false)
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async () => {
    if (isDeleting) return
    if (!confirm('确定要删除这条轻读吗？')) return
    setIsDeleting(true)
    try {
      await onDelete(moment.id)
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <Card className="group hover:shadow-md transition-shadow duration-200">
      <CardContent className="p-4">
        <div className="flex gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shrink-0">
            <span className="text-white font-medium text-sm">
              {moment.username.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-medium text-[var(--color-text-primary)]">
                {moment.username}
              </span>
              <span className="text-xs text-[var(--color-text-muted)]">
                {formatRelativeTime(moment.created_at)}
              </span>
            </div>
            
            {isEditing ? (
              <div className="mt-2">
                <textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value.slice(0, 500))}
                  className="w-full bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-lg p-3 resize-none focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] text-[var(--color-text-primary)]"
                  rows={3}
                />
                <div className="flex items-center justify-end gap-2 mt-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setIsEditing(false)
                      setEditContent(moment.content)
                    }}
                  >
                    <X size={14} />
                    取消
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleSave}
                    disabled={!editContent.trim() || isSaving}
                  >
                    <Check size={14} />
                    {isSaving ? '保存中...' : '保存'}
                  </Button>
                </div>
              </div>
            ) : (
              <p className="text-[var(--color-text-primary)] whitespace-pre-wrap break-words">
                {moment.content}
              </p>
            )}

            {isOwner && !isEditing && (
              <div className="flex items-center gap-2 mt-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 px-2 text-[var(--color-text-muted)] hover:text-[var(--color-accent)]"
                  onClick={() => setIsEditing(true)}
                >
                  <Edit2 size={14} />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 px-2 text-[var(--color-text-muted)] hover:text-red-500"
                  onClick={handleDelete}
                  disabled={isDeleting}
                >
                  <Trash2 size={14} />
                </Button>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default function Page() {
  const initialData = useData<{ moments: MomentListItem[] }>()
  const [moments, setMoments] = useState<MomentListItem[]>(initialData?.moments || [])
  const { isAuthenticated, user, isLoading } = useAuth()

  useEffect(() => {
    if (initialData?.moments) {
      setMoments(initialData.moments)
    }
  }, [initialData])

  const handlePost = async (content: string) => {
    const newMoment = await createMoment(content)
    setMoments([{
      id: newMoment.id,
      content: newMoment.content,
      username: newMoment.username,
      created_at: newMoment.created_at,
    }, ...moments])
  }

  const handleDelete = async (id: number) => {
    await deleteMoment(id)
    setMoments(moments.filter(m => m.id !== id))
  }

  const handleUpdate = async (id: number, content: string) => {
    await updateMoment(id, content)
    setMoments(moments.map(m => 
      m.id === id ? { ...m, content } : m
    ))
  }

  const refreshMoments = async () => {
    const fresh = await fetchMoments()
    setMoments(fresh)
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-16">
      {/* Page Header */}
      <div className="mb-8 text-center">
        <div className="inline-flex items-center gap-2 mb-4 opacity-0 animate-fade-in">
          <div className="p-2 rounded-xl bg-[var(--color-accent-subtle)]">
            <MessageCircle size={24} className="text-[var(--color-accent)]" />
          </div>
        </div>
        <h1 className="text-4xl md:text-5xl font-serif mb-4 opacity-0 animate-slide-up">
          轻读
        </h1>
        <p className="text-[var(--color-text-secondary)] opacity-0 animate-slide-up animate-delay-100">
          随想随记，轻松阅读
        </p>
      </div>

      {/* Composer - Only show when authenticated */}
      {!isLoading && isAuthenticated && (
        <div className="opacity-0 animate-slide-up animate-delay-200" style={{ animationFillMode: 'forwards' }}>
          <MomentComposer onPost={handlePost} />
        </div>
      )}

      {/* Login prompt for non-authenticated users */}
      {!isLoading && !isAuthenticated && (
        <Card className="mb-6 opacity-0 animate-slide-up animate-delay-200" style={{ animationFillMode: 'forwards' }}>
          <CardContent className="p-4 text-center text-[var(--color-text-muted)]">
            <p>登录后即可发布轻读</p>
          </CardContent>
        </Card>
      )}

      {/* Moments List */}
      <div className="space-y-4">
        {moments.length === 0 ? (
          <div className="text-center py-12 opacity-0 animate-fade-in animate-delay-300" style={{ animationFillMode: 'forwards' }}>
            <MessageCircle size={48} className="mx-auto mb-4 text-[var(--color-text-muted)]" />
            <p className="text-[var(--color-text-muted)]">
              还没有轻读，{isAuthenticated ? '发布第一条吧！' : '敬请期待...'}
            </p>
          </div>
        ) : (
          moments.map((moment, index) => (
            <div 
              key={moment.id}
              className="opacity-0 animate-slide-up"
              style={{ animationDelay: `${(index + 3) * 50}ms`, animationFillMode: 'forwards' }}
            >
              <MomentItem
                moment={moment}
                isOwner={isAuthenticated && user?.username === moment.username}
                onDelete={handleDelete}
                onUpdate={handleUpdate}
              />
            </div>
          ))
        )}
      </div>
    </div>
  )
}

