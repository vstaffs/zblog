import { ReactNode } from 'react'
import '@/index.css'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { usePageContext } from 'vike-react/usePageContext'

export default function Layout({ children }: { children: ReactNode }) {
  const pageContext = usePageContext()
  const isAdmin = pageContext.urlPathname.startsWith('/admin')

  // Admin pages use their own layout
  if (isAdmin) {
    return <>{children}</>
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 pt-20">{children}</main>
      <Footer />
    </div>
  )
}

