import type { Block } from 'payload'

import { validateYoutube } from './validators'

/** Vídeo de YouTube dentro del texto (se muestra con youtube-nocookie al pulsar reproducir). */
export const BloqueYoutube: Block = {
  slug: 'youtube',
  interfaceName: 'BloqueYoutube',
  labels: { singular: 'Vídeo de YouTube', plural: 'Vídeos de YouTube' },
  fields: [
    {
      name: 'url',
      label: 'Enlace de YouTube',
      type: 'text',
      required: true,
      validate: validateYoutube,
      admin: { description: 'Pega el enlace del vídeo: youtube.com/watch?v=… o youtu.be/…' },
    },
    {
      name: 'titulo',
      label: 'Título del vídeo',
      type: 'text',
      required: true,
      admin: { description: 'Se muestra bajo el vídeo y lo leen los lectores de pantalla.' },
    },
  ],
}

/** Varias fotos en cuadrícula, con el visor a pantalla completa y miniaturas. */
export const BloqueGaleria: Block = {
  slug: 'galeria',
  interfaceName: 'BloqueGaleria',
  labels: { singular: 'Galería de fotos', plural: 'Galerías de fotos' },
  fields: [
    {
      name: 'fotos',
      label: 'Fotos',
      type: 'array',
      required: true,
      minRows: 1,
      labels: { singular: 'Foto', plural: 'Fotos' },
      fields: [
        { name: 'foto', label: 'Foto', type: 'upload', relationTo: 'media', required: true },
        { name: 'pie', label: 'Pie de foto (opcional)', type: 'text' },
      ],
    },
  ],
}
