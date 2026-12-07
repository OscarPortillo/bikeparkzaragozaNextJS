import type { Field } from 'payload'

import { toSlug } from '@/lib/slugify'

/** Slug para la URL, generado desde otro campo si se deja vacío. */
export const slugField = (from: string): Field => ({
  name: 'slug',
  label: 'Dirección (URL)',
  type: 'text',
  index: true,
  unique: true,
  admin: {
    position: 'sidebar',
    description: 'Se genera sola a partir del título si la dejas vacía.',
  },
  hooks: {
    beforeValidate: [
      ({ value, data }) => {
        if (typeof value === 'string' && value.trim()) return toSlug(value)
        const source = data?.[from]
        return typeof source === 'string' ? toSlug(source) : value
      },
    ],
  },
})
