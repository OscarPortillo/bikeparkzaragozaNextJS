import type { CollectionConfig } from 'payload'

import { anyone, authenticated } from '@/access'
import { runRevalidation, wholeSite } from '@/hooks/revalidate'
import { toSlug } from '@/lib/slugify'

const webp = { format: 'webp' as const, options: { quality: 80 } }

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Foto', plural: 'Fotos' },
  admin: {
    group: 'Contenido',
    useAsTitle: 'alt',
    defaultColumns: ['filename', 'alt', 'blancoYNegro', 'updatedAt'],
  },
  access: { read: anyone, create: authenticated, update: authenticated, delete: authenticated },
  hooks: {
    // Nombre de archivo descriptivo a partir del texto alternativo.
    beforeOperation: [
      ({ operation, args, req }) => {
        const data = (args as { data?: { alt?: unknown } }).data
        if (operation === 'create' && req.file && typeof data?.alt === 'string') {
          const base = toSlug(data.alt)
          const dot = req.file.name.lastIndexOf('.')
          if (base) req.file.name = `${base}${dot > 0 ? req.file.name.slice(dot) : ''}`
        }
        return args
      },
    ],
    // Una foto puede aparecer en cualquier página.
    afterChange: [
      ({ doc, operation, req, context }) => {
        if (operation === 'update' && !context.disableRevalidate) runRevalidation(req, wholeSite())
        return doc
      },
    ],
    afterDelete: [
      ({ doc, req, context }) => {
        if (!context.disableRevalidate) runRevalidation(req, wholeSite())
        return doc
      },
    ],
  },
  fields: [
    {
      name: 'alt',
      label: 'Texto alternativo',
      type: 'text',
      required: true,
      admin: {
        description:
          'Describe la foto para quien no puede verla. Ej.: «Rider saltando la mesa grande de la línea azul».',
      },
    },
    {
      name: 'blancoYNegro',
      label: 'Mostrar en blanco y negro',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description: 'La foto se mostrará en blanco y negro en la web (el original no se toca).',
      },
    },
    { name: 'credito', label: 'Autor / créditos de la foto', type: 'text' },
  ],
  upload: {
    mimeTypes: ['image/*'],
    resizeOptions: { width: 2400, withoutEnlargement: true },
    formatOptions: webp,
    focalPoint: true,
    crop: true,
    adminThumbnail: 'thumbnail',
    imageSizes: [
      { name: 'thumbnail', width: 400, height: 300, position: 'centre', formatOptions: webp },
      { name: 'card', width: 768, height: 512, position: 'centre', formatOptions: webp },
      { name: 'tablet', width: 1280, formatOptions: webp, withoutEnlargement: true },
      { name: 'desktop', width: 1920, formatOptions: webp, withoutEnlargement: true },
      // JPEG para Open Graph: algunas redes no muestran WebP.
      {
        name: 'og',
        width: 1200,
        height: 630,
        position: 'centre',
        formatOptions: { format: 'jpeg', options: { quality: 82 } },
      },
    ],
  },
}
