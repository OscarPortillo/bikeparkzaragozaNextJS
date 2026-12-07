import { REDES } from '@/globals/Ajustes'
import type { Ajuste } from '@/payload-types'

import { Icon, type IconName } from '../ui/Icon'

const ICONO: Partial<Record<string, IconName>> = {
  instagram: 'instagram',
  tiktok: 'tiktok',
  youtube: 'youtube',
  facebook: 'facebook',
  whatsapp: 'whatsapp',
}

type Props = {
  redes: Ajuste['redes']
  /** «iconos»: solo el icono (pie). «lista»: icono, red y cuenta (contacto). */
  variante?: 'iconos' | 'lista'
  className?: string
  linkClassName?: string
}

/** Enlaces a redes sociales (solo las que haya en Ajustes). */
export function Redes({
  redes,
  variante = 'lista',
  className = '',
  linkClassName = 'link',
}: Props) {
  if (!redes?.length) return null
  return (
    <ul
      className={`flex flex-wrap ${variante === 'iconos' ? 'gap-1' : 'gap-x-6 gap-y-2'} ${className}`}
    >
      {redes.map((r, i) => {
        const red = REDES.find((x) => x.value === r.red)?.label ?? 'Enlace'
        const nombre = r.cuenta ? `${red} de ${r.cuenta}` : red
        return (
          <li key={r.id ?? i}>
            <a
              href={r.url}
              target="_blank"
              rel="noopener noreferrer me"
              title={variante === 'iconos' ? nombre : undefined}
              className={`inline-flex min-h-11 items-center gap-2 ${variante === 'iconos' ? 'min-w-11 justify-center' : ''} ${linkClassName}`}
            >
              <Icon name={ICONO[r.red] ?? 'externo'} className="h-5 w-5 shrink-0" />
              {variante === 'iconos' ? (
                <span className="sr-only">{nombre}</span>
              ) : (
                <span>
                  {red}
                  {r.cuenta && <span className="text-stone-600"> · {r.cuenta}</span>}
                </span>
              )}
              <span className="sr-only"> (abre en una pestaña nueva)</span>
            </a>
          </li>
        )
      })}
    </ul>
  )
}
