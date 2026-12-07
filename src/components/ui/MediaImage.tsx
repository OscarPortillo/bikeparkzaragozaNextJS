import Image from 'next/image'

import { asMedia, mediaSrc } from '@/lib/media'

type Props = {
  media: unknown
  sizes: string
  className?: string
  priority?: boolean
  fill?: boolean
}

/**
 * Foto del CMS con next/image: alt del CMS (obligatorio), tamaños responsive,
 * punto focal y blanco y negro si se marcó en el panel.
 */
export function MediaImage({ media, sizes, className = '', priority, fill }: Props) {
  const m = asMedia(media)
  const src = mediaSrc(m?.url)
  if (!m || !src) return null
  const bn = m.blancoYNegro ? 'bn' : ''
  const objectPosition =
    m.focalX != null && m.focalY != null ? `${m.focalX}% ${m.focalY}%` : undefined
  const common = {
    src,
    alt: m.alt,
    sizes,
    priority,
    fetchPriority: priority ? ('high' as const) : undefined,
  }
  if (fill) {
    return (
      <Image
        {...common}
        alt={common.alt}
        fill
        className={`object-cover ${bn} ${className}`}
        style={objectPosition ? { objectPosition } : undefined}
      />
    )
  }
  return (
    <Image
      {...common}
      alt={common.alt}
      width={m.width ?? 1200}
      height={m.height ?? 800}
      className={`${bn} ${className}`}
    />
  )
}
