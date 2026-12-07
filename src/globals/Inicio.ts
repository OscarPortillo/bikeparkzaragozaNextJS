import type { GlobalConfig } from 'payload'

import { anyone, authenticated } from '@/access'
import { revalidateGlobal } from '@/hooks/revalidate'
import { targets } from '@/lib/revalidation'

export const Inicio: GlobalConfig = {
  slug: 'inicio',
  label: 'Portada',
  admin: { group: 'Homenaje' },
  access: { read: anyone, update: authenticated },
  hooks: { afterChange: [revalidateGlobal(targets.inicio)] },
  fields: [
    {
      type: 'collapsible',
      label: 'Cabecera',
      fields: [
        { name: 'fraseHero', label: 'Frase de homenaje', type: 'textarea', admin: { rows: 2 } },
        { name: 'fotoHero', label: 'Foto de fondo', type: 'upload', relationTo: 'media' },
      ],
    },
    {
      type: 'collapsible',
      label: 'Bloque «Willy»',
      fields: [
        {
          name: 'willyTitulo',
          label: 'Nombre',
          type: 'text',
          admin: {
            description:
              'Se muestra como «En memoria de …». Si se deja vacío, se usa el nombre de la página de Willy.',
          },
        },
        { name: 'willyTexto', label: 'Texto', type: 'textarea' },
        {
          name: 'willyFoto',
          label: 'Foto',
          type: 'upload',
          relationTo: 'media',
          admin: {
            description: 'Si la dejas vacía se usa la foto principal de la página de Willy.',
          },
        },
      ],
    },
    {
      name: 'introParque',
      label: 'Texto sobre el parque (opcional)',
      type: 'textarea',
      admin: { description: 'Aparece junto a los accesos rápidos.' },
    },
  ],
}
