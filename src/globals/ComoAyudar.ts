import type { GlobalConfig } from 'payload'

import { anyone, authenticated } from '@/access'
import { validateUrl } from '@/fields/validators'
import { revalidateGlobal } from '@/hooks/revalidate'
import { targets } from '@/lib/revalidation'

export const ICONOS_AYUDA = [
  { label: 'Pala / mantenimiento', value: 'pala' },
  { label: 'Donación', value: 'donacion' },
  { label: 'Material', value: 'material' },
  { label: 'Difundir', value: 'difundir' },
  { label: 'Otro', value: 'otro' },
] as const

export const ComoAyudar: GlobalConfig = {
  slug: 'como-ayudar',
  label: 'Cómo ayudar',
  admin: { group: 'El parque' },
  access: { read: anyone, update: authenticated },
  hooks: { afterChange: [revalidateGlobal(targets.comoAyudar)] },
  fields: [
    { name: 'intro', label: 'Introducción', type: 'richText' },
    {
      name: 'formas',
      label: 'Formas de colaborar',
      type: 'array',
      labels: { singular: 'Forma de colaborar', plural: 'Formas de colaborar' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'titulo', label: 'Título', type: 'text', required: true },
            { name: 'icono', label: 'Icono', type: 'select', options: [...ICONOS_AYUDA] },
          ],
        },
        { name: 'descripcion', label: 'Descripción', type: 'textarea' },
        {
          type: 'row',
          fields: [
            { name: 'enlaceTexto', label: 'Texto del enlace (opcional)', type: 'text' },
            { name: 'enlaceUrl', label: 'Enlace (opcional)', type: 'text', validate: validateUrl },
          ],
        },
      ],
    },
    {
      name: 'mostrarJornadas',
      label: 'Mostrar las próximas jornadas de trabajo',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        description:
          'Las jornadas se crean en «Jornadas de trabajo». Si no hay futuras, no aparece nada.',
      },
    },
  ],
}
