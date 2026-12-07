/** Acepta URLs de YouTube (watch, youtu.be, shorts, embed). */
export const YOUTUBE_ID =
  /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/

export const youtubeId = (url: string | null | undefined): string | null =>
  (url && YOUTUBE_ID.exec(url)?.[1]) || null

export const validateYoutube = (value: unknown) =>
  !value || (typeof value === 'string' && youtubeId(value))
    ? true
    : 'Pega un enlace de YouTube válido.'

export const validateUrl = (value: unknown) => {
  if (!value) return true
  try {
    const url = new URL(String(value))
    return url.protocol === 'https:' || url.protocol === 'http:'
      ? true
      : 'La dirección debe empezar por https://'
  } catch {
    return 'Escribe una dirección completa, empezando por https://'
  }
}

/** «HH:MM» en 24 h. */
export const validateHora = (value: unknown) =>
  !value || (typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value))
    ? true
    : 'Formato 24 h, p. ej. 09:30'
