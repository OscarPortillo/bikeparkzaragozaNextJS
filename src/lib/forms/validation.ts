/** Validación de formularios en servidor (sin dependencias). */

export type FieldErrors<K extends string> = Partial<Record<K, string>>

export type FormState<K extends string> = {
  status: 'idle' | 'ok' | 'error'
  message?: string
  errors?: FieldErrors<K>
  /** Valores enviados, para no perderlos si hay errores. */
  values?: Partial<Record<K, string>>
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export const str = (fd: FormData, key: string) => {
  const v = fd.get(key)
  return typeof v === 'string' ? v.trim() : ''
}

export function checkText(
  value: string,
  label: string,
  min: number,
  max: number,
): string | undefined {
  if (!value) return `Escribe ${label}.`
  if (value.length < min) return `Es demasiado corto (mínimo ${min} caracteres).`
  if (value.length > max) return `Es demasiado largo (máximo ${max} caracteres).`
  return undefined
}

export const checkEmail = (value: string) =>
  !value
    ? 'Escribe tu email.'
    : !EMAIL.test(value) || value.length > 200
      ? 'Revisa el email: no parece válido.'
      : undefined

/**
 * Honeypot rellenado o envío en menos de 3 s desde que se cargó el formulario.
 * Sin hora de carga (navegador sin JavaScript) no se descarta: quedan el
 * honeypot y el límite de envíos por IP.
 */
export function looksLikeSpam(fd: FormData, now = Date.now()): boolean {
  if (str(fd, 'web')) return true
  const t = str(fd, 't')
  if (!t) return false
  const started = Number(t)
  return !Number.isFinite(started) || now - started < 3000
}

/** Para mensajes de correo en HTML. */
export const escapeHtml = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!,
  )
