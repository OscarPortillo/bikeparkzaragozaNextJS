import { DIAS } from '@/globals/Horario'
import type { Horario } from '@/payload-types'

import { dayKey } from './format'

export type DiaHorario = {
  key: (typeof DIAS)[number]['name']
  label: string
  schema: string
  abierto: boolean
  franjas: { desde: string; hasta: string }[]
}

/** Días con estado definido, en orden de lunes a domingo. Los «sin definir» se omiten. */
export function diasDefinidos(horario: Horario): DiaHorario[] {
  return DIAS.flatMap(({ name, label, schema }) => {
    const dia = horario.semana?.[name]
    if (!dia?.estado) return []
    return [
      {
        key: name,
        label,
        schema,
        abierto: dia.estado === 'abierto',
        franjas: (dia.franjas ?? []).map((f) => ({ desde: f.desde, hasta: f.hasta })),
      },
    ]
  })
}

export const textoFranjas = (dia: DiaHorario) =>
  !dia.abierto
    ? 'Cerrado'
    : dia.franjas.length
      ? dia.franjas.map((f) => `${f.desde} – ${f.hasta}`).join(' · ')
      : 'Todo el día'

/** Excepciones que aún no han terminado, ordenadas por fecha. */
export function excepcionesVigentes(horario: Horario, now = new Date()) {
  const hoy = dayKey(now)
  return (horario.excepciones ?? [])
    .filter((e) => dayKey(e.hasta || e.desde) >= hoy)
    .sort((a, b) => a.desde.localeCompare(b.desde))
}

/** Clave del día de hoy (lunes…domingo) en hora de Madrid. */
export function hoyKey(now = new Date()): DiaHorario['key'] {
  const domingo0 = new Date(now.toLocaleString('en-US', { timeZone: 'Europe/Madrid' })).getDay()
  return DIAS[(domingo0 + 6) % 7]!.name
}
