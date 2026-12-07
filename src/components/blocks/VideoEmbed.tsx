'use client'

import { useState } from 'react'

import { youtubeId } from '@/fields/validators'

import { Icon } from '../ui/Icon'

/**
 * Vídeo de YouTube en modo «sin cookies» (youtube-nocookie.com).
 * No se carga nada de YouTube hasta que se pulsa reproducir.
 */
export function VideoEmbed({ url, title }: { url: string; title: string }) {
  const [play, setPlay] = useState(false)
  const id = youtubeId(url)
  if (!id) return null

  return (
    <figure>
      <div className="relative aspect-video overflow-hidden bg-stone-900">
        {play ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
            title={title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            className="absolute inset-0 h-full w-full"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlay(true)}
            className="on-dark text-paper group absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center"
          >
            <span className="group-hover:bg-accent flex aspect-square h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-current transition-colors group-hover:border-transparent">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="ml-1 h-7 w-7"
                fill="currentColor"
              >
                <path d="M7 5l12 7-12 7z" />
              </svg>
            </span>
            <span className="sr-only">Reproducir vídeo: {title}</span>
            <span className="text-xs text-stone-400">
              Se cargará desde YouTube (sin cookies hasta reproducir)
            </span>
          </button>
        )}
      </div>
      <figcaption className="mt-2 flex items-center justify-between gap-4 text-sm text-stone-700">
        <span>{title}</span>
        <a
          href={`https://www.youtube.com/watch?v=${id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="link inline-flex shrink-0 items-center gap-1"
        >
          Ver en YouTube <Icon name="externo" className="h-3.5 w-3.5" />
          <span className="sr-only">(abre en una pestaña nueva)</span>
        </a>
      </figcaption>
    </figure>
  )
}
