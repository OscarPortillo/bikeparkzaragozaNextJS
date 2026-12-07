import type { CollectionConfig } from 'payload'

import { authenticated } from '@/access'

const webp = { format: 'webp' as const, options: { quality: 80 } }

/**
 * Fotos enviadas con los recuerdos. Separadas de «Fotos» porque las sube el público:
 * solo son visibles cuando su recuerdo está aprobado (lo sincroniza Recuerdos).
 * Se sirven siempre a través de Payload, que aplica este control de acceso.
 */
export const FotosRecuerdos: CollectionConfig = {
  slug: 'fotos-recuerdos',
  labels: { singular: 'Foto de recuerdo', plural: 'Fotos de recuerdos' },
  admin: {
    group: 'Libro de recuerdos',
    useAsTitle: 'filename',
    defaultColumns: ['filename', 'aprobada', 'createdAt'],
    description:
      'Se gestionan desde cada recuerdo. Solo son públicas si el recuerdo está aprobado.',
  },
  access: {
    read: ({ req: { user } }) => (user ? true : { aprobada: { equals: true } }),
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  fields: [
    {
      name: 'aprobada',
      label: 'Pública',
      type: 'checkbox',
      defaultValue: false,
      admin: { readOnly: true, description: 'Se marca sola al aprobar el recuerdo.' },
    },
    { name: 'alt', label: 'Texto alternativo', type: 'text' },
  ],
  upload: {
    staticDir: 'media-recuerdos',
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    resizeOptions: { width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true },
    formatOptions: webp,
    adminThumbnail: 'thumbnail',
    imageSizes: [
      { name: 'thumbnail', width: 400, height: 400, fit: 'inside', formatOptions: webp },
    ],
  },
}
