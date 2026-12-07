import { revalidatePath } from 'next/cache'
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
  PayloadRequest,
} from 'payload'

/**
 * Revalidación en caliente al guardar en el panel, sin redesplegar.
 * `layout` en '/' invalida toda la web (cabecera, pie, imágenes compartidas).
 */
export type RevalidateTarget = { path: string; type?: 'layout' | 'page' }

const skip = (req: PayloadRequest, context: Record<string, unknown>) =>
  Boolean(context.disableRevalidate) || Boolean(req.context?.disableRevalidate)

export function runRevalidation(req: PayloadRequest, targets: RevalidateTarget[]) {
  for (const { path, type } of targets) {
    try {
      revalidatePath(path, type)
    } catch (error) {
      // Fuera del runtime de Next (CLI de Payload, seed) no hay nada que revalidar.
      req.payload.logger.debug({ msg: `Revalidación omitida para ${path}`, err: error })
      return
    }
  }
  req.payload.logger.info(`Revalidado: ${targets.map((t) => t.path).join(', ')}`)
}

/** Documentos con borradores: solo cuenta lo que afecta a lo publicado. */
const affectsPublished = (
  doc?: { _status?: string | null } | null,
  previous?: { _status?: string | null } | null,
) =>
  !doc ||
  doc._status === undefined ||
  doc._status === 'published' ||
  previous?._status === 'published'

type Targets<T> = (doc: T, previous?: T | null) => RevalidateTarget[]

export const revalidateAfterChange =
  <T extends object>(fn: Targets<T>): CollectionAfterChangeHook =>
  ({ doc, previousDoc, req, context }) => {
    if (!skip(req, context) && affectsPublished(doc, previousDoc))
      runRevalidation(req, fn(doc as T, previousDoc as T | null))
    return doc
  }

export const revalidateAfterDelete =
  <T extends object>(fn: Targets<T>): CollectionAfterDeleteHook =>
  ({ doc, req, context }) => {
    if (!skip(req, context)) runRevalidation(req, fn(doc as T, null))
    return doc
  }

export const revalidateGlobal =
  (fn: () => RevalidateTarget[]): GlobalAfterChangeHook =>
  ({ doc, req, context }) => {
    if (!skip(req, context)) runRevalidation(req, fn())
    return doc
  }

export const wholeSite = (): RevalidateTarget[] => [{ path: '/', type: 'layout' }]
