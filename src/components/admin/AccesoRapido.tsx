import Link from 'next/link'
import type { Payload } from 'payload'

import { ESTADOS_PARQUE } from '@/globals/EstadoParque'

/**
 * Arriba del panel: lo que se toca desde el móvil estando en el parque.
 * Componente de servidor (Payload le pasa `payload`).
 */
export async function AccesoRapido({ payload }: { payload: Payload }) {
  const [estado, pendientes] = await Promise.all([
    payload.findGlobal({ slug: 'estado-parque', depth: 0, overrideAccess: true }),
    payload.count({
      collection: 'recuerdos',
      where: { estado: { equals: 'pendiente' } },
      overrideAccess: true,
    }),
  ])
  const label = ESTADOS_PARQUE.find((e) => e.value === estado.estado)?.label ?? 'Sin indicar'
  const fecha =
    estado.estado && estado.actualizado
      ? new Intl.DateTimeFormat('es-ES', {
          dateStyle: 'medium',
          timeStyle: 'short',
          timeZone: 'Europe/Madrid',
        }).format(new Date(estado.actualizado))
      : null

  return (
    <div className="bp-rapido">
      <Link className="bp-rapido__card bp-rapido__card--estado" href="/admin/globals/estado-parque">
        <span className="bp-rapido__eyebrow">Estado del parque</span>
        <strong className="bp-rapido__value" data-estado={estado.estado ?? 'ninguno'}>
          {label}
        </strong>
        {fecha && <span className="bp-rapido__meta">Actualizado: {fecha}</span>}
        <span className="bp-rapido__cta">Cambiar estado →</span>
      </Link>
      <Link
        className="bp-rapido__card"
        href="/admin/collections/recuerdos?where[estado][equals]=pendiente"
      >
        <span className="bp-rapido__eyebrow">Libro de recuerdos</span>
        <strong className="bp-rapido__value">
          {pendientes.totalDocs === 0
            ? 'Nada pendiente'
            : `${pendientes.totalDocs} pendiente${pendientes.totalDocs === 1 ? '' : 's'}`}
        </strong>
        <span className="bp-rapido__cta">Revisar →</span>
      </Link>
    </div>
  )
}
