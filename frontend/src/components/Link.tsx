import type { ComponentProps } from 'react'
import { usePageContext } from 'vike-react/usePageContext'
import { cn } from '@/lib/utils'

type Props = ComponentProps<'a'> & { href: string }

export function Link({ href, className, children, ...props }: Props) {
  const pageContext = usePageContext()
  const isActive = pageContext.urlPathname === href || 
    (href !== '/' && pageContext.urlPathname.startsWith(href))

  return (
    <a
      href={href}
      className={cn(className)}
      data-active={isActive}
      {...props}
    >
      {children}
    </a>
  )
}

