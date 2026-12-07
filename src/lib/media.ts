import type { Media } from '@/payload-types'

import { SITE_URL } from './env'

/** Las relaciones pueden venir como id (number) o como documento poblado. */
export const asMedia = (value: unknown): Media | null =>
  value && typeof value === 'object' && 'url' in value ? (value as Media) : null

export const asDoc = <T extends { id: number }>(value: number | T | null | undefined): T | null =>
  value && typeof value === 'object' ? value : null

/**
 * Payload devuelve URLs absolutas. Las de nuestro dominio pasan a relativas para que
 * next/image las trate como locales; las de R2 (dominio público) se dejan absolutas.
 */
export const mediaSrc = (url?: string | null): string | null => {
  if (!url) return null
  return url.startsWith(SITE_URL) ? url.slice(SITE_URL.length) || '/' : url
}
