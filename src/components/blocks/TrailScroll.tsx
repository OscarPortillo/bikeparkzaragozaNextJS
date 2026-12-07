'use client'

import { type ReactNode, useEffect, useId, useRef } from 'react'

/**
 * Sendero vertical (curvas y una curva cerrada en zigzag, como la del logo)
 * que se dibuja a medida que se lee la sección.
 *
 * - Sin JavaScript o con «reducir movimiento», el trazo aparece completo y quieto.
 * - Es decorativo: oculto a lectores de pantalla.
 */
const PATH =
  'M20 0 C 34 60 6 120 20 180 C 30 222 36 250 24 268 C 14 282 4 276 12 290 C 18 300 32 296 28 312 C 22 336 8 360 16 420 C 26 500 36 560 20 640 C 10 690 4 720 18 760 C 30 795 36 830 22 860 C 14 878 6 874 12 890 C 18 902 30 898 24 920 C 18 950 16 975 20 1000'

export function TrailScroll({ children }: { children: ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null)
  const reveal = useRef<SVGRectElement>(null)
  const clipId = `trail-${useId().replace(/[^\w-]/g, '')}`

  useEffect(() => {
    const el = wrap.current
    const r = reveal.current
    if (!el || !r) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let frame = 0
    const update = () => {
      frame = 0
      const rect = el.getBoundingClientRect()
      const vh = window.innerHeight
      // 0 cuando la sección asoma por abajo; 1 cuando su final pasa por el 70 % de la pantalla.
      const progress = (vh * 0.7 - rect.top) / Math.max(rect.height, 1)
      const clamped = Math.min(1, Math.max(0, progress))
      // El recorte descubre el trazo de arriba abajo (viewBox de 1000 de alto).
      r.setAttribute('height', String(clamped * 1000))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <div
      ref={wrap}
      className="relative grid grid-cols-[1.5rem_1fr] gap-4 sm:grid-cols-[3rem_1fr] sm:gap-8"
    >
      {/* Absoluto dentro de su columna: el alto lo marca el texto, no el SVG. */}
      <div className="relative">
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 40 1000"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
        >
          <defs>
            <clipPath id={clipId}>
              {/* Sin JS o con «reducir movimiento», el trazo queda completo. */}
              <rect ref={reveal} x="-10" y="0" width="60" height="1000" />
            </clipPath>
          </defs>
          <path
            d={PATH}
            fill="none"
            className="stroke-stone-300"
            strokeWidth="1.5"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
          <path
            clipPath={`url(#${clipId})`}
            d={PATH}
            fill="none"
            className="stroke-accent"
            strokeWidth="2.5"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  )
}
