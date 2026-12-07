'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useId, useRef, useState } from 'react'

import type { NavItem } from '@/lib/nav'

/**
 * Menú de móvil y tablet: panel a pantalla completa bajo la cabecera, que sigue visible
 * (logo y botón «Cerrar»). Mientras está abierto, el resto de la página queda inerte
 * (ni scroll ni foco con el teclado). Esc o el botón lo cierran.
 */
export function MobileMenu({ items }: { items: NavItem[] }) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const id = useId()
  const button = useRef<HTMLButtonElement>(null)

  // Cerrar al navegar.
  const [lastPath, setLastPath] = useState(pathname)
  if (pathname !== lastPath) {
    setLastPath(pathname)
    setOpen(false)
  }

  useEffect(() => {
    if (!open) return
    const close = () => {
      setOpen(false)
      button.current?.focus()
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    // Si se pasa a escritorio con el menú abierto, se cierra (el panel deja de existir).
    const desktop = window.matchMedia('(min-width: 80rem)')
    const onDesktop = () => desktop.matches && setOpen(false)

    const fondo = [document.getElementById('contenido'), document.querySelector('body > footer')]
    fondo.forEach((el) => el?.setAttribute('inert', ''))
    document.documentElement.style.overflow = 'hidden'
    document.addEventListener('keydown', onKey)
    desktop.addEventListener('change', onDesktop)
    return () => {
      fondo.forEach((el) => el?.removeAttribute('inert'))
      document.documentElement.style.overflow = ''
      document.removeEventListener('keydown', onKey)
      desktop.removeEventListener('change', onDesktop)
    }
  }, [open])

  return (
    <div className="xl:hidden">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className="-mr-2 flex h-11 min-w-11 touch-manipulation items-center justify-center gap-2 px-2 text-sm font-semibold tracking-widest uppercase"
      >
        <span>{open ? 'Cerrar' : 'Menú'}</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 8h16M4 16h16" />}
        </svg>
      </button>
      <nav
        id={id}
        aria-label="Menú principal"
        hidden={!open}
        className="bg-paper fixed inset-x-0 top-16 bottom-0 overflow-y-auto overscroll-contain border-t border-stone-200 px-5 pt-2 pb-[max(2.5rem,env(safe-area-inset-bottom))] sm:top-20 sm:px-8"
      >
        <ul className="flex max-w-xl flex-col">
          {items.map((item) => {
            const current = pathname === item.href || pathname.startsWith(`${item.href}/`)
            return (
              <li key={item.href} className="border-b border-stone-200">
                <Link
                  href={item.href}
                  aria-current={current ? 'page' : undefined}
                  className={`display flex min-h-14 items-center text-lg ${current ? 'text-accent' : 'hover:text-accent-strong'}`}
                >
                  {item.label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </div>
  )
}
