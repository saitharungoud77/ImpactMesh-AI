import type { ReactNode } from 'react'

interface Props {
  children: ReactNode
  className?: string
  as?: 'section' | 'div' | 'article'
}

export function GlassCard({ children, className = '', as: Tag = 'section' }: Props) {
  return <Tag className={`glass p-6 ${className}`}>{children}</Tag>
}
