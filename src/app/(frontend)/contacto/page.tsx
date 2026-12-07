import type { Metadata } from 'next'

import { Redes } from '@/components/blocks/Redes'
import { ContactForm } from '@/components/forms/ContactForm'
import { Container } from '@/components/ui/Container'
import { Icon } from '@/components/ui/Icon'
import { PageHeader } from '@/components/ui/PageHeader'
import { getAjustes } from '@/lib/queries'

export const metadata: Metadata = {
  title: 'Contacto',
  description: 'Escribe al BikePark Zaragoza.',
}

export default async function ContactoPage() {
  const a = await getAjustes()
  const hayRedes = Boolean(a.redes?.length)
  // Redes agrupadas por perfil, en el orden del panel; sin perfil = las del propio parque.
  const perfiles = [
    ...(a.redes ?? []).reduce((grupos, r) => {
      const perfil = r.perfil || a.nombre
      return grupos.set(perfil, [...(grupos.get(perfil) ?? []), r])
    }, new Map<string, NonNullable<typeof a.redes>>()),
  ]
  const emailVisible = a.emailPublico && a.emailContacto

  return (
    <>
      <PageHeader eyebrow="Escríbenos" title="Contacto" />
      <Container
        className={`grid gap-14 pt-6 pb-20 ${hayRedes || emailVisible ? 'lg:grid-cols-[1fr_20rem]' : ''}`}
      >
        <div className="max-w-2xl">
          {a.emailContacto ? (
            <ContactForm />
          ) : (
            <p>
              <mark className="pendiente">[PENDIENTE: email de contacto en Ajustes generales]</mark>
            </p>
          )}
        </div>
        {(hayRedes || emailVisible) && (
          <aside className="grid content-start gap-8">
            {emailVisible && (
              <section aria-labelledby="email">
                <h2 id="email" className="eyebrow">
                  Email
                </h2>
                <a
                  href={`mailto:${a.emailContacto}`}
                  className="link mt-2 inline-flex min-h-11 items-center gap-2 break-all"
                >
                  <Icon name="email" className="h-5 w-5 shrink-0" />
                  {a.emailContacto}
                </a>
              </section>
            )}
            {perfiles.map(([perfil, redes], i) => (
              <section key={perfil} aria-labelledby={`redes-${i}`}>
                <h2 id={`redes-${i}`} className="eyebrow">
                  {perfil}
                </h2>
                <Redes redes={redes} className="mt-2 flex-col !gap-y-0" />
              </section>
            ))}
          </aside>
        )}
      </Container>
    </>
  )
}
