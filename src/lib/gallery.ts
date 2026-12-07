import { asMedia, mediaSrc } from './media'

/** Foto lista para el visor (serializable: pasa de servidor a cliente). */
export type GalleryPhoto = {
  id: string
  src: string
  alt: string
  width: number
  height: number
  bn: boolean
  pie?: string | null
  focal?: string
}

type Row = { id?: string | null; foto?: unknown; pie?: string | null }

export function toGalleryPhotos(rows: Row[] | null | undefined): GalleryPhoto[] {
  return (rows ?? []).flatMap((row, i) => {
    const m = asMedia(row.foto)
    const src = mediaSrc(m?.url)
    if (!m || !src) return []
    return [
      {
        id: row.id ?? `${m.id}-${i}`,
        src,
        alt: m.alt,
        width: m.width ?? 1600,
        height: m.height ?? 1067,
        bn: Boolean(m.blancoYNegro),
        pie: row.pie,
        focal: m.focalX != null && m.focalY != null ? `${m.focalX}% ${m.focalY}%` : undefined,
      },
    ]
  })
}
