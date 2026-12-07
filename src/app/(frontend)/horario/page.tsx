import type { Metadata } from 'next'

import { ParkStatus } from '@/components/blocks/ParkStatus'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'
import { Texto } from '@/components/ui/Texto'
import { formatDateRange } from '@/lib/format'
import { diasDefinidos, excepcionesVigentes, hoyKey, textoFranjas } from '@/lib/horario'
import { getEstadoParque, getHorario } from '@/lib/queries'

export const metadata: Metadata = {
  title: 'Horario',
  description: 'Horario del BikePark Zaragoza, estado actual y cierres puntuales.',
}

// «Hoy» y las excepciones dependen de la fecha: se regenera cada hora además de al guardar.
export const revalidate = 3600

export default async function HorarioPage() {
  const [horario, estado] = await Promise.all([getHorario(), getEstadoParque()])
  const dias = diasDefinidos(horario)
  const excepciones = excepcionesVigentes(horario)
  const hoy = hoyKey()

  return (
    <>
      <PageHeader eyebrow="Cuándo venir" title="Horario" />
      <Container className="grid gap-12 pt-6 pb-20">
        <ParkStatus estado={estado} enlaceHorario={false} />

        {(dias.length > 0 || horario.nota) && (
          <section aria-labelledby="semanal">
            <h2 id="semanal" className="display text-xl sm:text-2xl">
              Horario semanal
            </h2>
            {horario.nota && (
              <p className="mt-4 max-w-2xl text-stone-700">
                <Texto>{horario.nota}</Texto>
              </p>
            )}
            {dias.length > 0 && (
              <table className="mt-6 w-full max-w-2xl border-collapse text-left">
                <caption className="sr-only">Horario de apertura por día de la semana</caption>
                <tbody>
                  {dias.map((d) => {
                    const esHoy = d.key === hoy
                    return (
                      <tr
                        key={d.key}
                        aria-current={esHoy ? 'date' : undefined}
                        className={`border-b border-stone-300 ${esHoy ? 'bg-white' : ''}`}
                      >
                        <th scope="row" className="py-3 pr-4 pl-3 font-semibold">
                          {d.label}
                          {esHoy && (
                            <span className="text-accent ml-2 text-xs font-semibold tracking-[0.12em] uppercase">
                              Hoy
                            </span>
                          )}
                        </th>
                        <td
                          className={`py-3 pr-3 text-right tabular-nums ${d.abierto ? '' : 'text-stone-600'}`}
                        >
                          {d.abierto && d.franjas.length > 0
                            ? d.franjas.map((f) => (
                                <span
                                  key={`${f.desde}-${f.hasta}`}
                                  className="block whitespace-nowrap"
                                >
                                  {f.desde} – {f.hasta}
                                </span>
                              ))
                            : textoFranjas(d)}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </section>
        )}

        {excepciones.length > 0 && (
          <section aria-labelledby="excepciones">
            <h2 id="excepciones" className="display text-xl sm:text-2xl">
              Cierres y cambios puntuales
            </h2>
            <ul className="mt-6 grid max-w-2xl gap-3">
              {excepciones.map((e, i) => (
                <li key={e.id ?? i} className="border-l-4 border-stone-400 bg-white/70 px-5 py-4">
                  <p className="font-semibold">{formatDateRange(e.desde, e.hasta)}</p>
                  <p className="text-stone-700">
                    {e.tipo === 'cerrado'
                      ? 'Cerrado'
                      : `Horario especial${e.horario ? `: ${e.horario}` : ''}`}
                    {e.motivo && <> · {e.motivo}</>}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </Container>
    </>
  )
}
