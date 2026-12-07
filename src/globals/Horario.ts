import type { Field, GlobalConfig } from 'payload'

import { anyone, authenticated } from '@/access'
import { validateHora } from '@/fields/validators'
import { revalidateGlobal } from '@/hooks/revalidate'
import { targets } from '@/lib/revalidation'

export const DIAS = [
  { name: 'lunes', label: 'Lunes', schema: 'Monday' },
  { name: 'martes', label: 'Martes', schema: 'Tuesday' },
  { name: 'miercoles', label: 'Miércoles', schema: 'Wednesday' },
  { name: 'jueves', label: 'Jueves', schema: 'Thursday' },
  { name: 'viernes', label: 'Viernes', schema: 'Friday' },
  { name: 'sabado', label: 'Sábado', schema: 'Saturday' },
  { name: 'domingo', label: 'Domingo', schema: 'Sunday' },
] as const

const dia = ({ name, label }: (typeof DIAS)[number]): Field => ({
  name,
  label,
  type: 'group',
  fields: [
    {
      name: 'estado',
      label: 'Ese día',
      type: 'select',
      admin: { isClearable: true, description: 'Vacío = sin definir (no se muestra).' },
      options: [
        { label: 'Abierto', value: 'abierto' },
        { label: 'Cerrado', value: 'cerrado' },
      ],
    },
    {
      name: 'franjas',
      label: 'Horas',
      type: 'array',
      labels: { singular: 'Franja', plural: 'Franjas' },
      admin: {
        condition: (_, sibling) => sibling?.estado === 'abierto',
        description: 'Vacío = abierto todo el día.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'desde',
              label: 'Desde',
              type: 'text',
              required: true,
              validate: validateHora,
              admin: { placeholder: '09:00' },
            },
            {
              name: 'hasta',
              label: 'Hasta',
              type: 'text',
              required: true,
              validate: validateHora,
              admin: { placeholder: '21:00' },
            },
          ],
        },
      ],
    },
  ],
})

export const Horario: GlobalConfig = {
  slug: 'horario',
  label: 'Horario',
  admin: { group: 'El parque' },
  access: { read: anyone, update: authenticated },
  hooks: { afterChange: [revalidateGlobal(targets.horario)] },
  fields: [
    {
      name: 'nota',
      label: 'Nota general',
      type: 'textarea',
      admin: {
        description: 'Texto que acompaña al horario (p. ej. cambios de verano o invierno).',
      },
    },
    {
      name: 'semana',
      label: 'Horario semanal',
      type: 'group',
      admin: { description: 'Si un día queda «Sin definir», no se muestra.' },
      fields: DIAS.map(dia),
    },
    {
      name: 'excepciones',
      label: 'Cierres o cambios puntuales',
      type: 'array',
      labels: { singular: 'Excepción', plural: 'Excepciones' },
      admin: { description: 'Solo se muestran las que aún no han pasado.' },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'desde',
              label: 'Desde',
              type: 'date',
              required: true,
              admin: { date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' } },
            },
            {
              name: 'hasta',
              label: 'Hasta (opcional)',
              type: 'date',
              admin: { date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' } },
            },
          ],
        },
        {
          name: 'tipo',
          label: 'Tipo',
          type: 'radio',
          required: true,
          defaultValue: 'cerrado',
          admin: { layout: 'horizontal' },
          options: [
            { label: 'Cerrado', value: 'cerrado' },
            { label: 'Horario especial', value: 'especial' },
          ],
        },
        {
          name: 'horario',
          label: 'Horario especial',
          type: 'text',
          admin: {
            condition: (_, sibling) => sibling?.tipo === 'especial',
            placeholder: '10:00 – 14:00',
          },
        },
        { name: 'motivo', label: 'Motivo (opcional)', type: 'text' },
      ],
    },
  ],
}
