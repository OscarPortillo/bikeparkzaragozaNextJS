import { REDES } from '@/globals/Ajustes'
import type { Ajuste } from '@/payload-types'

import { Icon } from '../ui/Icon'

type Props = { redes: Ajuste['redes']; className?: string; linkClassName?: string }

/** Enlaces a redes sociales (solo las que haya en Ajustes). */
export function Redes({ redes, className = '', linkClassName = 'link' }: Props) {
  if (!redes?.length) return null
  return (
    <ul className={`flex flex-wrap gap-x-6 gap-y-2 ${className}`}>
      {redes.map((r, i) => (
        <li key={r.id ?? i}>
          <a
            href={r.url}
            target="_blank"
            rel="noopener noreferrer me"
            className={`inline-flex min-h-11 items-center gap-1.5 ${linkClassName}`}
          >
            {REDES.find((x) => x.value === r.red)?.label ?? 'Enlace'}
            <Icon name="externo" className="h-3.5 w-3.5" />
            <span className="sr-only">(abre en una pestaña nueva)</span>
          </a>
        </li>
      ))}
    </ul>
  )
}
