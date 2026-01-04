import vikeReact from 'vike-react/config'
import type { Config } from 'vike/types'
import AdminLayout from './+Layout'

export default {
  extends: vikeReact,
  title: '管理后台 | Blog',
  ssr: false, // Admin pages don't need SSR
  Layout: AdminLayout,
} satisfies Config

