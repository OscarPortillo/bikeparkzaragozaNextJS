import type { Access } from 'payload'

/** Cualquier usuario del panel (todos son administradores). */
export const authenticated: Access = ({ req: { user } }) => Boolean(user)

/** Lectura pública. */
export const anyone: Access = () => true

/** Contenido con borradores: el público solo ve lo publicado. */
export const publishedOrAuthenticated: Access = ({ req: { user } }) => {
  if (user) return true
  return { _status: { equals: 'published' } }
}
