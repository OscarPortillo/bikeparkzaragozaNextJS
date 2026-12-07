'use client'

import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'

import type { GalleryPhoto } from '@/lib/gallery'

import { Icon } from '../ui/Icon'

type Props = { photos: GalleryPhoto[]; label: string }

/**
 * Cuadrícula de fotos + visor a pantalla completa (<dialog> nativo):
 * Esc cierra, ← → navegan, abajo hay miniaturas para saltar a cualquier foto
 * y el foco vuelve a la miniatura de la cuadrícula al cerrar.
 */
export function Gallery({ photos, label }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState<number | null>(null)
  const touchX = useRef<number | null>(null)
  const strip = useRef<HTMLElement>(null)

  const open = (i: number) => {
    setIndex(i)
    dialog.current?.showModal()
  }
  const close = () => dialog.current?.close()
  const go = useCallback(
    (delta: number) =>
      setIndex((i) => (i === null ? i : (i + delta + photos.length) % photos.length)),
    [photos.length],
  )

  useEffect(() => {
    const d = dialog.current
    if (!d) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    const onClose = () => setIndex(null)
    d.addEventListener('keydown', onKey)
    d.addEventListener('close', onClose)
    return () => {
      d.removeEventListener('keydown', onKey)
      d.removeEventListener('close', onClose)
    }
  }, [go])

  // Con el visor abierto, la página de detrás no se desplaza.
  const abierto = index !== null
  useEffect(() => {
    if (!abierto) return
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [abierto])

  // Mantiene visible la miniatura de la foto actual.
  useEffect(() => {
    if (index === null) return
    const thumb = strip.current?.querySelector('[aria-current="true"]')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    thumb?.scrollIntoView({
      block: 'nearest',
      inline: 'center',
      behavior: reduce ? 'auto' : 'smooth',
    })
  }, [index])

  if (!photos.length) return null
  const current = index === null ? null : photos[index]

  return (
    <>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
        {photos.map((p, i) => (
          <li key={p.id}>
            <button
              type="button"
              onClick={() => open(i)}
              className="group relative block aspect-square w-full overflow-hidden bg-stone-200"
              aria-label={`Ampliar foto ${i + 1} de ${photos.length}: ${p.alt}`}
            >
              <Image
                src={p.src}
                alt=""
                fill
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                className={`object-cover transition-transform duration-500 group-hover:scale-[1.03] ${p.bn ? 'bn' : ''}`}
                style={p.focal ? { objectPosition: p.focal } : undefined}
              />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        aria-label={label}
        className="on-dark text-paper m-0 h-dvh max-h-none w-screen max-w-none overscroll-contain bg-stone-950 px-0 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] backdrop:bg-stone-950/80"
        onClick={(e) => e.target === e.currentTarget && close()}
        onTouchStart={(e) => (touchX.current = e.touches[0]?.clientX ?? null)}
        onTouchEnd={(e) => {
          const start = touchX.current
          const end = e.changedTouches[0]?.clientX
          if (start != null && end != null && Math.abs(end - start) > 50) go(end < start ? 1 : -1)
          touchX.current = null
        }}
      >
        {current && (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
              <p aria-live="polite">
                {index! + 1} / {photos.length}
              </p>
              <button
                type="button"
                onClick={close}
                className="flex min-h-11 items-center gap-2 px-2 font-semibold tracking-[0.12em] uppercase"
                autoFocus
              >
                Cerrar
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
            <figure className="relative flex min-h-0 flex-1 flex-col items-center justify-center px-2 pb-3 sm:px-16">
              <div className="relative h-full w-full">
                <Image
                  key={current.id}
                  src={current.src}
                  alt={current.alt}
                  fill
                  sizes="100vw"
                  className={`object-contain ${current.bn ? 'bn' : ''}`}
                />
              </div>
              {current.pie && (
                <figcaption className="px-4 py-3 text-center text-stone-300">
                  {current.pie}
                </figcaption>
              )}
            </figure>
            {photos.length > 1 && (
              <div className="flex justify-center gap-3 py-4 sm:pointer-events-none sm:absolute sm:inset-x-0 sm:top-1/2 sm:-translate-y-1/2 sm:justify-between sm:px-3 sm:py-0">
                <button
                  type="button"
                  onClick={() => go(-1)}
                  className="pointer-events-auto flex h-12 w-12 items-center justify-center bg-stone-900/70 hover:bg-stone-800"
                  aria-label="Foto anterior"
                >
                  <Icon name="flecha" className="h-5 w-5 rotate-180" />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  className="pointer-events-auto flex h-12 w-12 items-center justify-center bg-stone-900/70 hover:bg-stone-800"
                  aria-label="Foto siguiente"
                >
                  <Icon name="flecha" className="h-5 w-5" />
                </button>
              </div>
            )}
            {photos.length > 1 && (
              <nav
                ref={strip}
                aria-label="Miniaturas"
                className="shrink-0 overflow-x-auto border-t border-stone-800 px-3 py-3"
                // El deslizamiento por la tira la desplaza; no cambia de foto.
                onTouchStart={(e) => e.stopPropagation()}
                onTouchEnd={(e) => e.stopPropagation()}
              >
                <ul className="mx-auto flex w-max gap-2">
                  {photos.map((p, i) => (
                    <li key={p.id}>
                      <button
                        type="button"
                        onClick={() => setIndex(i)}
                        aria-current={i === index ? 'true' : undefined}
                        aria-label={`Ver foto ${i + 1} de ${photos.length}: ${p.alt}`}
                        className={`relative block h-14 w-14 overflow-hidden bg-stone-800 outline-offset-2 transition-opacity sm:h-16 sm:w-16 ${
                          i === index
                            ? 'ring-accent-soft opacity-100 ring-2'
                            : 'opacity-50 hover:opacity-90'
                        }`}
                      >
                        <Image
                          src={p.src}
                          alt=""
                          fill
                          sizes="64px"
                          className={`object-cover ${p.bn ? 'bn' : ''}`}
                          style={p.focal ? { objectPosition: p.focal } : undefined}
                        />
                      </button>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </div>
        )}
      </dialog>
    </>
  )
}
