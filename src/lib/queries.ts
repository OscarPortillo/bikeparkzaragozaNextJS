import 'server-only'

import { cache } from 'react'

import { getPayloadClient } from './payload'

/**
 * Lecturas del CMS para las páginas públicas. `cache` evita repetir la misma
 * consulta en un render (layout + página + metadata). Las páginas se regeneran
 * al guardar en el panel (revalidatePath).
 */
const global = <
  S extends Parameters<Awaited<ReturnType<typeof getPayloadClient>>['findGlobal']>[0]['slug'],
>(
  slug: S,
  depth = 1,
) =>
  cache(async () => {
    const payload = await getPayloadClient()
    return payload.findGlobal({ slug, depth })
  })

export const getAjustes = global('ajustes')
export const getEstadoParque = global('estado-parque', 0)
export const getHorario = global('horario', 0)
export const getNormas = global('normas', 0)
export const getParque = global('parque')
export const getInicio = global('inicio')
export const getWilly = global('willy')
export const getComoAyudar = global('como-ayudar', 0)

export const getZonas = cache(async () => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'zonas',
    where: { visible: { equals: true } },
    sort: '_order',
    limit: 100,
    depth: 1,
  })
  return docs
})

export const getUltimasNoticias = cache(async (limit = 3) => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'avisos',
    where: { _status: { equals: 'published' } },
    sort: '-fecha',
    limit,
    depth: 1,
  })
  return docs
})

export const getAlbumes = cache(async () => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'albumes',
    where: { _status: { equals: 'published' } },
    sort: '_order',
    limit: 200,
    depth: 1,
  })
  return docs
})

export const getAlbum = cache(async (slug: string) => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'albumes',
    where: { and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }] },
    limit: 1,
    depth: 1,
  })
  return docs[0] ?? null
})

/** Jornadas que aún no han terminado (o empiezan hoy o después). */
export const getProximasJornadas = cache(async () => {
  const payload = await getPayloadClient()
  const inicioHoy = new Date()
  inicioHoy.setHours(0, 0, 0, 0)
  const { docs } = await payload.find({
    collection: 'jornadas',
    where: {
      or: [
        { fin: { greater_than_equal: new Date().toISOString() } },
        { inicio: { greater_than_equal: inicioHoy.toISOString() } },
      ],
    },
    sort: 'inicio',
    limit: 10,
    depth: 0,
  })
  return docs
})

export const getNoticias = cache(async () => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'avisos',
    where: { _status: { equals: 'published' } },
    sort: '-fecha',
    limit: 200,
    depth: 1,
  })
  return docs
})

export const getNoticia = cache(async (slug: string) => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'avisos',
    where: { and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }] },
    limit: 1,
    depth: 1,
  })
  return docs[0] ?? null
})

/** Recuerdos aprobados, los más recientes primero. */
export const getRecuerdosAprobados = cache(async () => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'recuerdos',
    where: { estado: { equals: 'aprobado' } },
    sort: '-aprobadoEl',
    limit: 300,
    depth: 1,
    select: { nombre: true, mensaje: true, foto: true, aprobadoEl: true, createdAt: true },
  })
  return docs
})
