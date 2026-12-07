/**
 * Marcadores [PENDIENTE: …] para todo el contenido real que aún no existe.
 * Solo rellena campos vacíos: nunca sobrescribe lo que ya se haya escrito en el panel.
 *
 * Los únicos datos reales que se cargan son los que se dieron al encargar la web:
 * el nombre del parque (logo), el código postal 50007, Zaragoza, el enlace de
 * Google Maps, sus coordenadas y el nombre «Willy».
 */
import type { GlobalSlug, Payload } from 'payload'

import { isRichTextEmpty, lexicalParagraphs } from '@/lib/lexical'
import { pendiente as P } from '@/lib/pendiente'

const GOOGLE_MAPS_URL = 'https://maps.app.goo.gl/EdnvQXSVRPP8H4f97'

const isEmpty = (value: unknown): boolean => {
  if (value === null || value === undefined || value === '') return true
  if (Array.isArray(value)) return value.length === 0
  if (typeof value === 'object' && value && 'root' in value) return isRichTextEmpty(value)
  return false
}

/** Copia de `defaults` solo las claves que están vacías en `current`. */
const missing = (current: Record<string, unknown>, defaults: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(defaults).filter(([key]) => isEmpty(current[key])))

const ctx = { disableRevalidate: true }

async function fillGlobal(payload: Payload, slug: GlobalSlug, defaults: Record<string, unknown>) {
  const found: unknown = await payload.findGlobal({ slug, overrideAccess: true, depth: 0 })
  const current = found as Record<string, unknown>
  const data = missing(current, defaults)
  const keys = Object.keys(data)
  if (!keys.length) return console.log(`• ${slug}: nada que rellenar.`)
  await payload.updateGlobal({ slug, data, overrideAccess: true, depth: 0, context: ctx })
  console.log(`✔ ${slug}: ${keys.join(', ')}`)
}

const rich = (que: string) => lexicalParagraphs(P(que))

export async function seedPlaceholders(payload: Payload) {
  await fillGlobal(payload, 'ajustes', {
    nombre: 'BikePark Zaragoza',
    descripcion: P('descripción del parque para buscadores'),
    direccion: P('dirección del parque'),
    codigoPostal: '50007',
    localidad: 'Zaragoza',
    googleMapsUrl: GOOGLE_MAPS_URL,
    // Coordenadas facilitadas por Oscar (6-12-2026).
    latitud: 41.613535495937136,
    longitud: -0.8938583959420194,
    indicaciones: rich('indicaciones para llegar'),
    aparcamiento: P('dónde aparcar'),
    titular: P('titular de la web'),
    nif: P('NIF/CIF del titular'),
    domicilioLegal: P('domicilio a efectos legales'),
  })

  // El estado se deja sin elegir: no sabemos si ahora mismo está abierto o cerrado.
  await fillGlobal(payload, 'estado-parque', { mensaje: P('estado actual del parque') })

  await fillGlobal(payload, 'horario', { nota: P('horario semanal del parque') })

  await fillGlobal(payload, 'normas', {
    normas: [{ texto: P('normas del parque') }],
    avisoResponsabilidad: rich('aviso de responsabilidad y uso de casco'),
  })

  await fillGlobal(payload, 'parque', {
    descripcion: rich('descripción del parque'),
    mantenimiento: rich('quién mantiene el parque hoy'),
  })

  await fillGlobal(payload, 'como-ayudar', {
    intro: rich('introducción de «Cómo ayudar»'),
    formas: [
      { titulo: P('forma de colaborar'), descripcion: P('en qué consiste y cómo apuntarse') },
    ],
  })

  await fillGlobal(payload, 'inicio', {
    fraseHero: P('frase de homenaje de la portada'),
    willyTitulo: 'Willy',
    willyTexto: P('texto del bloque de Willy en la portada'),
  })

  await fillGlobal(payload, 'willy', {
    nombre: 'Willy',
    texto: rich('texto de Oscar sobre Willy'),
  })

  const zonas = await payload.count({ collection: 'zonas', overrideAccess: true })
  if (zonas.totalDocs === 0) {
    await payload.create({
      collection: 'zonas',
      data: {
        nombre: P('nombre de la línea o zona'),
        descripcion: P('descripción, dificultad y bici recomendada'),
      },
      overrideAccess: true,
      context: ctx,
    })
    console.log('✔ zonas: una línea de ejemplo con marcadores')
  } else {
    console.log('• zonas: ya hay contenido.')
  }
}
