import { usePageContext } from 'vike-react/usePageContext'

export default function Head() {
  const pageContext = usePageContext()
  const { title, description } = pageContext.config || {}

  return (
    <>
      <meta charSet="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <meta name="theme-color" content="#0a0a0b" />
      <meta name="robots" content="index, follow" />
      
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
      
      {description && <meta name="description" content={description} />}
      <meta property="og:site_name" content="Zero.blog" />
      
      <script dangerouslySetInnerHTML={{
        __html: `(function() {
          const theme = localStorage.getItem('theme') || 
            (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
          document.documentElement.setAttribute('data-theme', theme);
        })();`
      }} />
    </>
  )
}

