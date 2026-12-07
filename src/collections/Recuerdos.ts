import type { CollectionConfig } from 'payload'

import { authenticated } from '@/access'
import { runRevalidation } from '@/hooks/revalidate'
import { targets } from '@/lib/revalidation'

export const ESTADOS_RECUERDO = [
  { label: 'Pendiente de revisar', value: 'pendiente' },
  { label: 'Aprobado (se publica)', value: 'aprobado' },
  { label: 'Rechazado', value: 'rechazado' },
] as const

const relId = (value: unknown): number | null => {
  if (typeof value === 'number') return value
  if (value && typeof value === 'object' && 'id' in value)
    return Number((value as { id: unknown }).id)
  return null
}

/**
 * Libro de recuerdos. Los envía el público desde la web (fase 6, con la API local);
 * NADA se publica hasta que un admin lo aprueba aquí.
 */
export const Recuerdos: CollectionConfig = {
  slug: 'recuerdos',
  labels: { singular: 'Recuerdo', plural: 'Recuerdos' },
  admin: {
    group: 'Libro de recuerdos',
    useAsTitle: 'nombre',
    defaultColumns: ['nombre', 'mensaje', 'estado', 'createdAt'],
    listSearchableFields: ['nombre', 'mensaje'],
    description: 'Revisa cada recuerdo y márcalo como «Aprobado» para publicarlo.',
  },
  defaultSort: '-createdAt',
  access: {
    // El público solo ve los aprobados. El envío desde la web usa la API local (no esta regla).
    read: ({ req: { user } }) => (user ? true : { estado: { equals: 'aprobado' } }),
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  hooks: {
    beforeChange: [
      ({ data, originalDoc }) => {
        if (data.estado === 'aprobado' && originalDoc?.estado !== 'aprobado') {
          data.aprobadoEl = new Date().toISOString()
        }
        return data
      },
    ],
    afterChange: [
      async ({ doc, previousDoc, req, context }) => {
        const fotoId = relId(doc.foto)
        const visible = doc.estado === 'aprobado'
        if (fotoId) {
          await req.payload.update({
            collection: 'fotos-recuerdos',
            id: fotoId,
            data: { aprobada: visible, alt: `Foto compartida por ${doc.nombre}` },
            overrideAccess: true,
            req,
          })
        }
        if (!context.disableRevalidate && (visible || previousDoc?.estado === 'aprobado')) {
          runRevalidation(req, targets.recuerdos())
        }
        return doc
      },
    ],
    afterDelete: [
      async ({ doc, req, context }) => {
        const fotoId = relId(doc.foto)
        if (fotoId) {
          await req.payload.delete({
            collection: 'fotos-recuerdos',
            id: fotoId,
            overrideAccess: true,
            req,
          })
        }
        if (!context.disableRevalidate && doc.estado === 'aprobado')
          runRevalidation(req, targets.recuerdos())
        return doc
      },
    ],
  },
  fields: [
    {
      name: 'estado',
      label: 'Estado',
      type: 'radio',
      required: true,
      defaultValue: 'pendiente',
      options: [...ESTADOS_RECUERDO],
      admin: { position: 'sidebar', layout: 'vertical' },
    },
    {
      name: 'aprobadoEl',
      label: 'Aprobado el',
      type: 'date',
      admin: { position: 'sidebar', readOnly: true, date: { displayFormat: 'd MMM yyyy, HH:mm' } },
    },
    { name: 'nombre', label: 'Nombre', type: 'text', required: true, maxLength: 80 },
    { name: 'mensaje', label: 'Recuerdo', type: 'textarea', required: true, maxLength: 3000 },
    { name: 'foto', label: 'Foto', type: 'upload', relationTo: 'fotos-recuerdos' },
    {
      name: 'vistaPrevia',
      type: 'ui',
      admin: { components: { Field: '/components/admin/FotoRecuerdoPreview#FotoRecuerdoPreview' } },
    },
    {
      name: 'consentimiento',
      label: 'Aceptó la publicación y el aviso de privacidad',
      type: 'checkbox',
      required: true,
    },
    {
      name: 'ipHash',
      label: 'Huella de IP (hash, no reversible)',
      type: 'text',
      index: true,
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: 'Solo para limitar envíos repetidos.',
      },
    },
  ],
}
