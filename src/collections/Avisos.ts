import { BlocksFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import type { CollectionConfig } from 'payload'

import { authenticated, publishedOrAuthenticated } from '@/access'
import { BloqueGaleria, BloqueYoutube } from '@/fields/bloquesContenido'
import { slugField } from '@/fields/slug'
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'
import { targets } from '@/lib/revalidation'

/**
 * Noticias (en la web: /noticias). El slug interno sigue siendo «avisos» para no renombrar
 * tablas en la base de datos; no se ve en ningún sitio público.
 */
export const Avisos: CollectionConfig = {
  slug: 'avisos',
  labels: { singular: 'Noticia', plural: 'Noticias' },
  admin: {
    group: 'Contenido',
    description:
      'Se publican en la web en «Noticias». En el contenido puedes añadir fotos (botón «Subir» o «/») y bloques de vídeo de YouTube o galería de fotos (botón «+» o «/»).',
    useAsTitle: 'titulo',
    defaultColumns: ['titulo', 'fecha', '_status'],
  },
  defaultSort: '-fecha',
  versions: { drafts: true, maxPerDoc: 20 },
  access: {
    read: publishedOrAuthenticated,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  hooks: {
    afterChange: [revalidateAfterChange(targets.avisos)],
    afterDelete: [revalidateAfterDelete(targets.avisos)],
  },
  fields: [
    { name: 'titulo', label: 'Título', type: 'text', required: true },
    slugField('titulo'),
    {
      name: 'fecha',
      label: 'Fecha',
      type: 'date',
      required: true,
      defaultValue: () => new Date().toISOString(),
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' },
      },
    },
    {
      name: 'imagen',
      label: 'Imagen de portada',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Sale en el listado, en la portada y al compartir en redes.' },
    },
    {
      name: 'resumen',
      label: 'Resumen',
      type: 'textarea',
      maxLength: 240,
      admin: { description: 'Una o dos frases para el listado y para compartir en redes.' },
    },
    {
      name: 'contenido',
      label: 'Contenido',
      type: 'richText',
      editor: lexicalEditor({
        features: ({ rootFeatures }) => [
          ...rootFeatures,
          BlocksFeature({ blocks: [BloqueYoutube, BloqueGaleria] }),
        ],
      }),
    },
  ],
}
