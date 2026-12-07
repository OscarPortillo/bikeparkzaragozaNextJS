import type { Field } from 'payload'

/** Lista de fotos con pie opcional (galerías). */
export const photosField = (name = 'fotos', label = 'Fotos'): Field => ({
  name,
  label,
  type: 'array',
  labels: { singular: 'Foto', plural: 'Fotos' },
  admin: { initCollapsed: true },
  fields: [
    { name: 'foto', label: 'Foto', type: 'upload', relationTo: 'media', required: true },
    { name: 'pie', label: 'Pie de foto', type: 'text' },
  ],
})
