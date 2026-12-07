'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

/** Enlace del menú con estado activo (aria-current) y subrayado en el acento. */
export function NavLink({ href, children }: { href: string; children: ReactNode }) {
  const pathname = usePathname()
  const current = pathname === href || pathname.startsWith(`${href}/`)
  return (
    <Link
      href={href}
      aria-current={current ? 'page' : undefined}
      className={`py-2 text-xs font-semibold tracking-[0.14em] uppercase underline-offset-[0.5em] hover:underline ${
        current ? 'text-accent decoration-accent underline decoration-2' : ''
      }`}
    >
      {children}
    </Link>
  )
}
