import type { GlobalConfig } from 'payload'

import { anyone, authenticated } from '@/access'
import { revalidateGlobal } from '@/hooks/revalidate'
import { targets } from '@/lib/revalidation'

/** Página «El parque». Las líneas y zonas están en su propia colección. */
export const Parque: GlobalConfig = {
  slug: 'parque',
  label: 'Página «El parque»',
  admin: { group: 'El parque' },
  access: { read: anyone, update: authenticated },
  hooks: { afterChange: [revalidateGlobal(targets.parque)] },
  fields: [
    { name: 'foto', label: 'Foto de cabecera', type: 'upload', relationTo: 'media' },
    {
      name: 'aviso',
      label: 'Aviso destacado',
      type: 'textarea',
      admin: { description: 'Se muestra recuadrado al principio de la página.' },
    },
    { name: 'descripcion', label: 'Descripción del parque', type: 'richText' },
    { name: 'mantenimiento', label: 'Quién lo mantiene hoy', type: 'richText' },
  ],
}
