import type { GlobalConfig } from 'payload'

import { anyone, authenticated } from '@/access'
import { revalidateGlobal } from '@/hooks/revalidate'
import { targets } from '@/lib/revalidation'

export const CATEGORIAS_NORMA = [
  { label: 'Seguridad', value: 'seguridad' },
  { label: 'Respeto', value: 'respeto' },
  { label: 'Cuidado de las líneas', value: 'lineas' },
  { label: 'Entorno', value: 'entorno' },
] as const

/** Lista de normas: se ordena arrastrando las filas. */
export const Normas: GlobalConfig = {
  slug: 'normas',
  label: 'Normas',
  admin: { group: 'El parque' },
  access: { read: anyone, update: authenticated },
  hooks: { afterChange: [revalidateGlobal(targets.normas)] },
  fields: [
    { name: 'intro', label: 'Introducción (opcional)', type: 'textarea' },
    {
      name: 'normas',
      label: 'Normas',
      type: 'array',
      labels: { singular: 'Norma', plural: 'Normas' },
      admin: { description: 'Arrastra para cambiar el orden.' },
      fields: [
        { name: 'texto', label: 'Norma', type: 'text', required: true },
        { name: 'detalle', label: 'Explicación (opcional)', type: 'textarea' },
        {
          name: 'categoria',
          label: 'Categoría (opcional)',
          type: 'select',
          options: [...CATEGORIAS_NORMA],
        },
      ],
    },
    {
      name: 'avisoResponsabilidad',
      label: 'Aviso de responsabilidad y uso de casco',
      type: 'richText',
      admin: { description: 'Se muestra destacado en la página de normas.' },
    },
  ],
}
