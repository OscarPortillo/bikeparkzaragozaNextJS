import type { CollectionConfig } from 'payload'

import { authenticated } from '@/access'

/** Solo administradores: quien tiene cuenta lo gestiona todo. */
export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Administrador', plural: 'Administradores' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email'],
    group: 'Administración',
  },
  auth: {
    tokenExpiration: 60 * 60 * 24 * 30, // 30 días: se usa desde el móvil en el parque
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
  },
  access: {
    create: authenticated,
    read: authenticated,
    update: authenticated,
    delete: authenticated,
    admin: ({ req: { user } }) => Boolean(user),
  },
  fields: [{ name: 'name', label: 'Nombre', type: 'text', required: true }],
}
