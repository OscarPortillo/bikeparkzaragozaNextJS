import type { ReactNode } from 'react'

type Props = { children: ReactNode; className?: string; size?: 'prose' | 'default' | 'wide' }

const widths = { prose: 'max-w-3xl', default: 'max-w-6xl', wide: 'max-w-7xl' }

export function Container({ children, className = '', size = 'default' }: Props) {
  return (
    <div className={`mx-auto w-full px-5 sm:px-8 ${widths[size]} ${className}`}>{children}</div>
  )
}
