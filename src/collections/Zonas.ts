import type { CollectionConfig } from 'payload'

import { anyone, authenticated } from '@/access'
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'
import { targets } from '@/lib/revalidation'

export const DIFICULTADES = [
  { label: 'Iniciación', value: 'iniciacion' },
  { label: 'Media', value: 'media' },
  { label: 'Avanzada', value: 'avanzada' },
  { label: 'Experta', value: 'experta' },
] as const

export const BICIS = [
  { label: 'BMX', value: 'bmx' },
  { label: 'BMX race', value: 'bmx-race' },
  { label: 'Dirt jump', value: 'dirt' },
  { label: 'Slopestyle', value: 'slopestyle' },
  { label: 'Trail', value: 'trail' },
  { label: 'Enduro', value: 'enduro' },
  { label: 'Descenso (DH)', value: 'dh' },
] as const

/** Líneas y zonas del parque. Se ordenan arrastrando en el listado. */
export const Zonas: CollectionConfig = {
  slug: 'zonas',
  labels: { singular: 'Línea o zona', plural: 'Líneas y zonas' },
  orderable: true,
  admin: {
    group: 'El parque',
    useAsTitle: 'nombre',
    defaultColumns: ['nombre', 'tipo', 'dificultad', 'visible'],
    description: 'Arrastra las filas para cambiar el orden en la web.',
  },
  access: { read: anyone, create: authenticated, update: authenticated, delete: authenticated },
  hooks: {
    afterChange: [revalidateAfterChange(targets.zonas)],
    afterDelete: [revalidateAfterDelete(targets.zonas)],
  },
  fields: [
    { name: 'nombre', label: 'Nombre', type: 'text', required: true },
    {
      type: 'row',
      fields: [
        {
          name: 'tipo',
          label: 'Tipo',
          type: 'select',
          defaultValue: 'linea',
          options: [
            { label: 'Línea', value: 'linea' },
            { label: 'Zona', value: 'zona' },
          ],
        },
        { name: 'dificultad', label: 'Dificultad', type: 'select', options: [...DIFICULTADES] },
      ],
    },
    {
      name: 'bicis',
      label: 'Bici recomendada',
      type: 'select',
      hasMany: true,
      options: [...BICIS],
    },
    { name: 'foto', label: 'Foto', type: 'upload', relationTo: 'media' },
    { name: 'descripcion', label: 'Descripción', type: 'textarea' },
    {
      name: 'visible',
      label: 'Mostrar en la web',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        position: 'sidebar',
        description: 'Desmárcalo para ocultarla sin borrarla (p. ej. en obras).',
      },
    },
  ],
}
