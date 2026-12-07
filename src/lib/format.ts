const TZ = 'Europe/Madrid'

const fmt = (opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('es-ES', { timeZone: TZ, ...opts })

const dateLong = fmt({ day: 'numeric', month: 'long', year: 'numeric' })
const dateNoYear = fmt({ day: 'numeric', month: 'long' })
const dayOnly = fmt({ day: 'numeric' })
const monthYear = fmt({ month: 'numeric', year: 'numeric' })
const year = fmt({ year: 'numeric' })
const weekdayDate = fmt({ weekday: 'long', day: 'numeric', month: 'long' })
const dateTime = fmt({ day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })
const time = fmt({ hour: '2-digit', minute: '2-digit' })
const ymd = fmt({ year: 'numeric', month: '2-digit', day: '2-digit' })

const toDate = (v: string | Date) => (typeof v === 'string' ? new Date(v) : v)

export const formatDate = (v?: string | Date | null) => (v ? dateLong.format(toDate(v)) : '')
export const formatWeekdayDate = (v?: string | Date | null) =>
  v ? weekdayDate.format(toDate(v)) : ''
/** «6 de diciembre, 22:59» */
export const formatDateTime = (v?: string | Date | null) => (v ? dateTime.format(toDate(v)) : '')

/** «18:30» */
export const formatTime = (v?: string | Date | null) => (v ? time.format(toDate(v)) : '')

/** Clave AAAA-MM-DD en hora de Madrid, para comparar días. */
export const dayKey = (v: string | Date) => {
  const parts = ymd.formatToParts(toDate(v))
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  return `${get('year')}-${get('month')}-${get('day')}`
}

/** «5 de marzo de 2026», «5 – 7 de marzo de 2026» o «28 de febrero – 2 de marzo de 2026» */
export function formatDateRange(start?: string | null, end?: string | null): string {
  if (!start) return ''
  if (!end || dayKey(start) === dayKey(end)) return formatDate(start)
  const a = toDate(start)
  const b = toDate(end)
  if (monthYear.format(a) === monthYear.format(b)) return `${dayOnly.format(a)} – ${formatDate(b)}`
  if (year.format(a) === year.format(b)) return `${dateNoYear.format(a)} – ${formatDate(b)}`
  return `${formatDate(a)} – ${formatDate(b)}`
}

/** `<time dateTime>` necesita ISO. */
export const isoDate = (v?: string | null) => (v ? toDate(v).toISOString() : undefined)
