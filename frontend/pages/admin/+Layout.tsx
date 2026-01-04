import type { ReactNode } from 'react'
import '@/index.css'

// Empty layout to override the parent layout
export default function AdminPageLayout({ children }: { children: ReactNode }) {
  return <>{children}</>
}

