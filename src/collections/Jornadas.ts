import type { CollectionConfig } from 'payload'

import { anyone, authenticated } from '@/access'
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'
import { targets } from '@/lib/revalidation'

/** Jornadas de pala, mantenimiento o voluntariado. En la web solo salen las futuras. */
export const Jornadas: CollectionConfig = {
  slug: 'jornadas',
  labels: { singular: 'Jornada de trabajo', plural: 'Jornadas de trabajo' },
  admin: {
    group: 'El parque',
    useAsTitle: 'titulo',
    defaultColumns: ['titulo', 'inicio'],
  },
  defaultSort: 'inicio',
  access: { read: anyone, create: authenticated, update: authenticated, delete: authenticated },
  hooks: {
    afterChange: [revalidateAfterChange(targets.jornadas)],
    afterDelete: [revalidateAfterDelete(targets.jornadas)],
  },
  fields: [
    { name: 'titulo', label: 'Título', type: 'text', required: true },
    {
      type: 'row',
      fields: [
        {
          name: 'inicio',
          label: 'Empieza',
          type: 'date',
          required: true,
          admin: {
            date: {
              pickerAppearance: 'dayAndTime',
              timeFormat: 'HH:mm',
              displayFormat: 'd MMM yyyy, HH:mm',
            },
          },
        },
        {
          name: 'fin',
          label: 'Termina (opcional)',
          type: 'date',
          admin: {
            date: {
              pickerAppearance: 'dayAndTime',
              timeFormat: 'HH:mm',
              displayFormat: 'd MMM yyyy, HH:mm',
            },
          },
        },
      ],
    },
    { name: 'puntoEncuentro', label: 'Punto de encuentro', type: 'text' },
    { name: 'descripcion', label: 'Qué se va a hacer', type: 'textarea' },
    { name: 'queTraer', label: 'Qué traer', type: 'textarea' },
  ],
}
