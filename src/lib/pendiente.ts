/** Marcador visible para contenido real que aún no se ha escrito. Nunca se inventa. */
export const PENDIENTE_RE = /\[PENDIENTE[^\]]*\]/

export const pendiente = (que: string) => `[PENDIENTE: ${que}]`

export const isPendiente = (value: unknown): boolean =>
  typeof value === 'string' && PENDIENTE_RE.test(value)
