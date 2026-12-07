import type { GlobalConfig } from 'payload'

import { anyone, authenticated } from '@/access'
import { revalidateGlobal } from '@/hooks/revalidate'
import { targets } from '@/lib/revalidation'

export const ESTADOS_PARQUE = [
  { label: 'Abierto', value: 'abierto' },
  { label: 'Cerrado', value: 'cerrado' },
  { label: 'Cerrado por lluvia o barro', value: 'lluvia' },
  { label: 'En obras', value: 'obras' },
] as const

export type EstadoParqueValue = (typeof ESTADOS_PARQUE)[number]['value']

/** Pensado para cambiarlo desde el móvil estando en el parque: un toque y Guardar. */
export const EstadoParque: GlobalConfig = {
  slug: 'estado-parque',
  label: 'Estado del parque',
  admin: {
    group: 'El parque',
    description: 'Cambia el estado y pulsa Guardar: la web se actualiza al momento.',
  },
  access: { read: anyone, update: authenticated },
  hooks: {
    beforeChange: [({ data }) => ({ ...data, actualizado: new Date().toISOString() })],
    afterChange: [revalidateGlobal(targets.estadoParque)],
  },
  fields: [
    {
      name: 'estado',
      label: 'Estado',
      type: 'radio',
      options: [...ESTADOS_PARQUE],
      admin: { layout: 'vertical' },
    },
    {
      name: 'mensaje',
      label: 'Mensaje (opcional)',
      type: 'textarea',
      maxLength: 280,
      admin: { rows: 3, description: 'Ej.: motivo del cierre o cuándo se prevé reabrir.' },
    },
    {
      name: 'actualizado',
      label: 'Última actualización',
      type: 'date',
      admin: { readOnly: true, date: { displayFormat: 'd MMM yyyy, HH:mm' } },
    },
  ],
}
