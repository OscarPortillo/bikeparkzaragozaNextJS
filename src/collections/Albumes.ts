import type { CollectionConfig } from 'payload'

import { authenticated, publishedOrAuthenticated } from '@/access'
import { photosField } from '@/fields/photos'
import { slugField } from '@/fields/slug'
import { validateYoutube } from '@/fields/validators'
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'
import { targets } from '@/lib/revalidation'

export const Albumes: CollectionConfig = {
  slug: 'albumes',
  labels: { singular: 'Álbum', plural: 'Álbumes' },
  orderable: true,
  admin: {
    group: 'Contenido',
    useAsTitle: 'titulo',
    defaultColumns: ['titulo', 'fecha', '_status'],
    description: 'Galería de fotos y vídeos. Arrastra las filas para ordenar.',
  },
  versions: { drafts: true, maxPerDoc: 10 },
  access: {
    read: publishedOrAuthenticated,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  hooks: {
    afterChange: [revalidateAfterChange(targets.albumes)],
    afterDelete: [revalidateAfterDelete(targets.albumes)],
  },
  fields: [
    { name: 'titulo', label: 'Título', type: 'text', required: true },
    slugField('titulo'),
    {
      name: 'fecha',
      label: 'Fecha',
      type: 'date',
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' },
      },
    },
    {
      name: 'portada',
      label: 'Portada',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Si la dejas vacía se usa la primera foto.' },
    },
    { name: 'descripcion', label: 'Descripción', type: 'textarea' },
    photosField(),
    {
      name: 'videos',
      label: 'Vídeos de YouTube',
      type: 'array',
      labels: { singular: 'Vídeo', plural: 'Vídeos' },
      admin: {
        initCollapsed: true,
        description: 'Se insertan con youtube-nocookie.com (sin cookies hasta darle a reproducir).',
      },
      fields: [
        {
          name: 'url',
          label: 'Enlace de YouTube',
          type: 'text',
          required: true,
          validate: validateYoutube,
        },
        { name: 'titulo', label: 'Título', type: 'text', required: true },
      ],
    },
  ],
}
