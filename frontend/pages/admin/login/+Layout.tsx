import type { ReactNode } from 'react'

// Login page uses its own simple layout (no AdminLayout)
export default function Layout({ children }: { children: ReactNode }) {
  return <>{children}</>
}

