import { Fragment } from 'react'

import { PENDIENTE_RE } from '@/lib/pendiente'

const SPLIT = /(\[PENDIENTE[^\]]*\])/g

/**
 * Texto plano del CMS: respeta saltos de línea y resalta los marcadores
 * [PENDIENTE: …] para localizarlos de un vistazo.
 */
export function Texto({ children }: { children?: string | null }) {
  if (!children) return null
  return (
    <>
      {children.split('\n').map((line, i, lines) => (
        <Fragment key={i}>
          {line.split(SPLIT).map((part, j) =>
            PENDIENTE_RE.test(part) ? (
              <mark key={j} className="pendiente">
                {part}
              </mark>
            ) : (
              part
            ),
          )}
          {i < lines.length - 1 && <br />}
        </Fragment>
      ))}
    </>
  )
}
