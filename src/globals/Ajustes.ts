import { BlocksFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import type { GlobalConfig } from 'payload'

import { anyone, authenticated } from '@/access'
import { BloqueYoutube } from '@/fields/bloquesContenido'
import { validateUrl } from '@/fields/validators'
import { revalidateGlobal } from '@/hooks/revalidate'
import { targets } from '@/lib/revalidation'

export const REDES = [
  { label: 'Instagram', value: 'instagram' },
  { label: 'Facebook', value: 'facebook' },
  { label: 'YouTube', value: 'youtube' },
  { label: 'TikTok', value: 'tiktok' },
  { label: 'Strava', value: 'strava' },
  { label: 'WhatsApp', value: 'whatsapp' },
  { label: 'Otra', value: 'otra' },
] as const

export const Ajustes: GlobalConfig = {
  slug: 'ajustes',
  label: 'Ajustes generales',
  admin: { group: 'Ajustes' },
  access: { read: anyone, update: authenticated },
  hooks: { afterChange: [revalidateGlobal(targets.ajustes)] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'General',
          fields: [
            { name: 'nombre', label: 'Nombre del parque', type: 'text', required: true },
            {
              name: 'descripcion',
              label: 'Descripción para buscadores',
              type: 'textarea',
              maxLength: 170,
              admin: { description: 'Lo que muestra Google bajo el título. Máx. 160 caracteres.' },
            },
            {
              name: 'imagenCompartir',
              label: 'Imagen para compartir en redes',
              type: 'upload',
              relationTo: 'media',
              admin: { description: 'Se usa en las páginas que no tienen imagen propia.' },
            },
          ],
        },
        {
          label: 'Contacto y redes',
          fields: [
            {
              name: 'emailContacto',
              label: 'Email de contacto',
              type: 'email',
              admin: {
                description:
                  'Aquí llegan los mensajes del formulario de contacto. No se muestra en la web.',
              },
            },
            {
              name: 'emailPublico',
              label: 'Mostrar el email en la web',
              type: 'checkbox',
              defaultValue: false,
            },
            {
              name: 'redes',
              label: 'Redes sociales',
              type: 'array',
              labels: { singular: 'Red', plural: 'Redes' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'red',
                      label: 'Red',
                      type: 'select',
                      required: true,
                      options: [...REDES],
                    },
                    {
                      name: 'url',
                      label: 'Enlace',
                      type: 'text',
                      required: true,
                      validate: validateUrl,
                    },
                    {
                      name: 'perfil',
                      label: 'Perfil (opcional)',
                      type: 'text',
                      admin: {
                        placeholder: 'Surron Zaragoza',
                        description:
                          'Vacío = del bikepark (sale también en el pie). Si no, se agrupa con ese nombre en Contacto.',
                      },
                    },
                    {
                      name: 'cuenta',
                      label: 'Cuenta (opcional)',
                      type: 'text',
                      admin: {
                        placeholder: '@zaragozabikepark',
                        description: 'Para distinguir varias cuentas de la misma red.',
                      },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Ubicación',
          fields: [
            { name: 'direccion', label: 'Dirección', type: 'textarea' },
            {
              type: 'row',
              fields: [
                { name: 'codigoPostal', label: 'Código postal', type: 'text' },
                { name: 'localidad', label: 'Localidad', type: 'text' },
              ],
            },
            {
              name: 'googleMapsUrl',
              label: 'Enlace de Google Maps',
              type: 'text',
              validate: validateUrl,
              admin: {
                description:
                  'Solo se usa si no hay coordenadas: con ellas, «Cómo llegar» abre la ruta desde la ubicación del visitante.',
              },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'latitud',
                  label: 'Latitud',
                  type: 'number',
                  min: -90,
                  max: 90,
                  admin: {
                    step: 0.000001,
                    description:
                      'Ej.: 41.6488. En Google Maps: clic derecho sobre el parque → copiar coordenadas.',
                  },
                },
                {
                  name: 'longitud',
                  label: 'Longitud',
                  type: 'number',
                  min: -180,
                  max: 180,
                  admin: {
                    step: 0.000001,
                    description: 'Ej.: -0.8891. Sin coordenadas el mapa no se muestra.',
                  },
                },
              ],
            },
            { name: 'indicaciones', label: 'Cómo llegar', type: 'richText' },
            {
              name: 'aparcamiento',
              label: 'Aparcamiento',
              type: 'richText',
              admin: { description: 'Puedes añadir enlaces y un vídeo de YouTube (botón «+»).' },
              editor: lexicalEditor({
                features: ({ rootFeatures }) => [
                  ...rootFeatures,
                  BlocksFeature({ blocks: [BloqueYoutube] }),
                ],
              }),
            },
          ],
        },
        {
          label: 'Datos legales',
          description:
            'Se muestran públicamente en el aviso legal y la política de privacidad. Si falta alguno, allí aparece como [PENDIENTE].',
          fields: [
            { name: 'titular', label: 'Titular de la web (persona o entidad)', type: 'text' },
            { name: 'nif', label: 'NIF / CIF', type: 'text' },
            { name: 'domicilioLegal', label: 'Domicilio a efectos legales', type: 'textarea' },
            {
              name: 'emailLegal',
              label: 'Email para ejercer derechos de privacidad',
              type: 'email',
              admin: {
                description: 'Se publica en el aviso legal y en la política de privacidad.',
              },
            },
          ],
        },
      ],
    },
  ],
}
