import { describe, expect, it } from 'vitest'

import { validateHora, validateUrl, youtubeId } from '@/fields/validators'
import { isRichTextEmpty, lexicalParagraphs } from '@/lib/lexical'
import { comoLlegarUrl } from '@/lib/mapas'
import { isPendiente, pendiente } from '@/lib/pendiente'
import { toSlug } from '@/lib/slugify'

describe('slug', () => {
  it('quita tildes, eñes y signos', () => {
    expect(toSlug('Día de pala: ¡línea Roja! (año 2025)')).toBe('dia-de-pala-linea-roja-ano-2025')
  })
})

describe('validadores', () => {
  it('YouTube', () => {
    expect(youtubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=3')).toBe('dQw4w9WgXcQ')
    expect(youtubeId('https://youtu.be/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ')
    expect(youtubeId('https://vimeo.com/123')).toBeNull()
  })
  it('hora 24 h', () => {
    expect(validateHora('09:30')).toBe(true)
    expect(validateHora('24:00')).not.toBe(true)
  })
  it('URL', () => {
    expect(validateUrl('https://instagram.com/x')).toBe(true)
    expect(validateUrl('instagram.com/x')).not.toBe(true)
    expect(validateUrl('javascript:alert(1)')).not.toBe(true)
  })
})

describe('rich text y marcadores', () => {
  it('detecta rich text vacío', () => {
    expect(isRichTextEmpty(null)).toBe(true)
    expect(isRichTextEmpty(lexicalParagraphs(''))).toBe(true)
    expect(isRichTextEmpty(lexicalParagraphs('Hola'))).toBe(false)
  })
  it('marcadores PENDIENTE', () => {
    expect(pendiente('normas')).toBe('[PENDIENTE: normas]')
    expect(isPendiente('Texto [PENDIENTE: x]')).toBe(true)
    expect(isPendiente('Texto normal')).toBe(false)
  })
})

describe('horario', async () => {
  const { diasDefinidos, excepcionesVigentes, hoyKey, textoFranjas } = await import('@/lib/horario')
  const h = {
    id: 1,
    semana: {
      lunes: { estado: 'cerrado' },
      martes: { estado: 'abierto', franjas: [{ desde: '10:00', hasta: '14:00' }] },
      miercoles: { estado: 'abierto', franjas: [] },
      jueves: {},
    },
    excepciones: [
      { desde: '2026-01-01T00:00:00.000Z', tipo: 'cerrado' },
      { desde: '2026-12-20T12:00:00.000Z', hasta: '2026-12-26T12:00:00.000Z', tipo: 'cerrado' },
    ],
  } as never
  it('omite días sin definir y formatea franjas', () => {
    const dias = diasDefinidos(h)
    expect(dias.map((d) => d.key)).toEqual(['lunes', 'martes', 'miercoles'])
    expect(dias.map(textoFranjas)).toEqual(['Cerrado', '10:00 – 14:00', 'Todo el día'])
  })
  it('solo excepciones vigentes', () => {
    expect(excepcionesVigentes(h, new Date('2026-12-21T10:00:00Z'))).toHaveLength(1)
  })
  it('día de hoy en Madrid', () => {
    // Domingo 23:30 UTC = lunes 00:30 en Madrid
    expect(hoyKey(new Date('2026-12-06T23:30:00Z'))).toBe('lunes')
  })
})

describe('rangos de fechas', async () => {
  const { formatDateRange } = await import('@/lib/format')
  it('mismo mes, mismo año y años distintos', () => {
    expect(formatDateRange('2026-12-24T12:00:00Z', '2026-12-26T12:00:00Z')).toBe(
      '24 – 26 de diciembre de 2026',
    )
    expect(formatDateRange('2026-11-28T12:00:00Z', '2026-12-02T12:00:00Z')).toBe(
      '28 de noviembre – 2 de diciembre de 2026',
    )
    expect(formatDateRange('2026-12-30T12:00:00Z', '2027-01-02T12:00:00Z')).toBe(
      '30 de diciembre de 2026 – 2 de enero de 2027',
    )
    expect(formatDateRange('2026-12-24T12:00:00Z')).toBe('24 de diciembre de 2026')
  })
})

describe('formularios', async () => {
  const { checkEmail, checkText, escapeHtml, looksLikeSpam } =
    await import('@/lib/forms/validation')
  const { rateLimit } = await import('@/lib/forms/rate-limit')
  const fd = (o: Record<string, string>) => {
    const f = new FormData()
    for (const [k, v] of Object.entries(o)) f.set(k, v)
    return f
  }
  it('valida email y longitudes', () => {
    expect(checkEmail('a@b.es')).toBeUndefined()
    expect(checkEmail('a@b')).toBeDefined()
    expect(checkText('', 'tu nombre', 2, 80)).toBe('Escribe tu nombre.')
    expect(checkText('ab', 'x', 2, 80)).toBeUndefined()
  })
  it('detecta spam por honeypot o por rapidez', () => {
    const now = 100_000
    expect(looksLikeSpam(fd({ web: 'http://spam', t: '0' }), now)).toBe(true)
    expect(looksLikeSpam(fd({ t: String(now - 1000) }), now)).toBe(true)
    expect(looksLikeSpam(fd({ t: String(now - 10_000) }), now)).toBe(false)
    expect(looksLikeSpam(fd({}), now)).toBe(false) // sin JS
    expect(looksLikeSpam(fd({ t: 'x' }), now)).toBe(true)
  })
  it('limita envíos por ventana', () => {
    expect([1, 2, 3, 4].map((i) => rateLimit('k', 3, 1000, i))).toEqual([true, true, true, false])
    expect(rateLimit('k', 3, 1000, 2000)).toBe(true)
  })
  it('escapa HTML', () => {
    expect(escapeHtml('<b>"x"</b>')).toBe('&lt;b&gt;&quot;x&quot;&lt;/b&gt;')
  })
})

describe('mapas', () => {
  it('ruta de Google Maps hasta unas coordenadas', () => {
    expect(comoLlegarUrl(41.620642, -0.899295)).toBe(
      'https://www.google.com/maps/dir/?api=1&destination=41.620642,-0.899295',
    )
  })
})
