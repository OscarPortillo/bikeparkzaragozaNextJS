/** Qué rutas se regeneran cuando cambia cada contenido. */
import type { RevalidateTarget } from '@/hooks/revalidate'

import { paths } from './paths'

const page = (path: string): RevalidateTarget => ({ path, type: 'page' })
const layout = (path: string): RevalidateTarget => ({ path, type: 'layout' })
const sitemap = page('/sitemap.xml')

export const targets = {
  /** Ajustes afectan a cabecera, pie, JSON-LD y ubicación: toda la web. */
  ajustes: () => [layout('/')],
  estadoParque: () => [page(paths.home), page(paths.horario)],
  horario: () => [page(paths.horario), page(paths.home)],
  inicio: () => [page(paths.home)],
  willy: () => [page(paths.willy), page(paths.home)],
  parque: () => [page(paths.parque)],
  normas: () => [page(paths.normas)],
  comoAyudar: () => [page(paths.comoAyudar)],
  zonas: () => [page(paths.parque)],
  jornadas: () => [page(paths.comoAyudar), page(paths.home)],
  recuerdos: () => [page(paths.recuerdos), page(paths.willy)],
  avisos: (doc: { slug?: string | null }, prev?: { slug?: string | null } | null) => {
    const list = [page(paths.home), page(paths.noticias), sitemap]
    if (doc.slug) list.push(page(paths.noticia(doc.slug)))
    if (prev?.slug && prev.slug !== doc.slug) list.push(page(paths.noticia(prev.slug)))
    return list
  },
  albumes: (doc: { slug?: string | null }, prev?: { slug?: string | null } | null) => {
    const list = [page(paths.galeria), sitemap]
    if (doc.slug) list.push(page(paths.album(doc.slug)))
    if (prev?.slug && prev.slug !== doc.slug) list.push(page(paths.album(prev.slug)))
    return list
  },
} satisfies Record<string, (...args: never[]) => RevalidateTarget[]>
