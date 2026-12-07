import Link from 'next/link'

import { ESTADOS_PARQUE, type EstadoParqueValue } from '@/globals/EstadoParque'
import { formatDateTime, isoDate } from '@/lib/format'
import { paths } from '@/lib/paths'
import type { EstadoParque } from '@/payload-types'

import { Icon, type IconName } from '../ui/Icon'
import { Texto } from '../ui/Texto'

const STYLE: Record<EstadoParqueValue, { icon: IconName; color: string; ring: string }> = {
  abierto: { icon: 'check', color: 'text-status-open', ring: 'border-status-open' },
  cerrado: { icon: 'cerrado', color: 'text-status-closed', ring: 'border-status-closed' },
  lluvia: { icon: 'lluvia', color: 'text-status-weather', ring: 'border-status-weather' },
  obras: { icon: 'obras', color: 'text-status-works', ring: 'border-status-works' },
}

type Props = { estado: EstadoParque; enlaceHorario?: boolean; className?: string }

/**
 * Estado del parque, siempre con texto (nunca solo color). Si no hay estado ni
 * mensaje, no se pinta nada. La fecha solo aparece si hay un estado elegido.
 */
export function ParkStatus({ estado, enlaceHorario = true, className = '' }: Props) {
  const value = estado.estado as EstadoParqueValue | null | undefined
  if (!value && !estado.mensaje) return null
  const style = value ? STYLE[value] : null
  const label = ESTADOS_PARQUE.find((e) => e.value === value)?.label

  return (
    <section
      aria-labelledby="estado-parque"
      className={`border-l-4 bg-stone-50 px-5 py-5 shadow-[0_1px_0_rgb(0_0_0/0.04)] sm:px-7 ${style?.ring ?? 'border-stone-300'} ${className}`}
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h2 id="estado-parque" className="eyebrow !text-stone-600">
          Estado del parque
        </h2>
        {label && style && (
          <p className={`display flex items-center gap-2 text-xl sm:text-2xl ${style.color}`}>
            <Icon name={style.icon} className="h-7 w-7 shrink-0" />
            {label}
          </p>
        )}
      </div>
      {estado.mensaje && (
        <p className="mt-3 max-w-2xl text-stone-800">
          <Texto>{estado.mensaje}</Texto>
        </p>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-stone-600">
        {value && estado.actualizado && (
          <p>
            Actualizado el{' '}
            <time dateTime={isoDate(estado.actualizado)}>{formatDateTime(estado.actualizado)}</time>
          </p>
        )}
        {enlaceHorario && (
          <Link
            href={paths.horario}
            className="link inline-flex min-h-11 items-center gap-1 font-medium"
          >
            Ver horario <Icon name="flecha" className="h-4 w-4" />
          </Link>
        )}
      </div>
    </section>
  )
}
