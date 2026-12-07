import type { GlobalConfig } from 'payload'

import { anyone, authenticated } from '@/access'
import { photosField } from '@/fields/photos'
import { revalidateGlobal } from '@/hooks/revalidate'
import { targets } from '@/lib/revalidation'

/** Página central del homenaje. Todo opcional salvo el nombre: lo vacío no se muestra. */
export const Willy: GlobalConfig = {
  slug: 'willy',
  label: 'Willy',
  admin: { group: 'Homenaje' },
  access: { read: anyone, update: authenticated },
  hooks: { afterChange: [revalidateGlobal(targets.willy)] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Presentación',
          fields: [
            { name: 'nombre', label: 'Nombre', type: 'text', required: true },
            { name: 'nombreCompleto', label: 'Nombre completo (opcional)', type: 'text' },
            {
              type: 'row',
              fields: [
                {
                  name: 'nacimiento',
                  label: 'Nacimiento (opcional)',
                  type: 'text',
                  admin: {
                    description: 'Como quieras que aparezca: «1975» o «3 de marzo de 1975».',
                  },
                },
                {
                  name: 'fallecimiento',
                  label: 'Fallecimiento (opcional)',
                  type: 'text',
                  admin: { description: 'Vacío = no se muestran fechas.' },
                },
              ],
            },
            { name: 'foto', label: 'Foto principal', type: 'upload', relationTo: 'media' },
            {
              name: 'entradilla',
              label: 'Entradilla (opcional)',
              type: 'textarea',
              admin: { description: 'Una o dos frases bajo el nombre.' },
            },
          ],
        },
        {
          label: 'Texto',
          fields: [{ name: 'texto', label: 'Texto', type: 'richText' }],
        },
        {
          label: 'Línea de tiempo',
          fields: [
            {
              name: 'hitos',
              label: 'Hitos del parque',
              type: 'array',
              labels: { singular: 'Hito', plural: 'Hitos' },
              admin: {
                description: 'Opcional. Construcción de líneas, eventos… en orden cronológico.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'fecha',
                      label: 'Fecha',
                      type: 'text',
                      required: true,
                      admin: { placeholder: '2015 o marzo de 2015' },
                    },
                    { name: 'titulo', label: 'Título', type: 'text', required: true },
                  ],
                },
                { name: 'descripcion', label: 'Descripción', type: 'textarea' },
                { name: 'foto', label: 'Foto', type: 'upload', relationTo: 'media' },
              ],
            },
          ],
        },
        {
          label: 'Recuerdos destacados',
          fields: [
            {
              name: 'frases',
              label: 'Frases o recuerdos destacados',
              type: 'array',
              labels: { singular: 'Frase', plural: 'Frases' },
              admin: { description: 'Solo lo que quieras destacar. Se muestran tal cual.' },
              fields: [
                { name: 'texto', label: 'Texto', type: 'textarea', required: true },
                { name: 'autor', label: 'Quién lo dice o recuerda (opcional)', type: 'text' },
              ],
            },
          ],
        },
        {
          label: 'Galería',
          fields: [photosField('galeria', 'Fotos de Willy')],
        },
      ],
    },
  ],
}
