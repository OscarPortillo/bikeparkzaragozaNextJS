import type { Metadata } from 'next'

import { Redes } from '@/components/blocks/Redes'
import { ContactForm } from '@/components/forms/ContactForm'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'
import { getAjustes } from '@/lib/queries'

export const metadata: Metadata = {
  title: 'Contacto',
  description: 'Escribe al BikePark Zaragoza.',
}

export default async function ContactoPage() {
  const a = await getAjustes()
  const hayRedes = Boolean(a.redes?.length)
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
                  className="link mt-2 inline-block text-lg break-all"
                >
                  {a.emailContacto}
                </a>
              </section>
            )}
            {hayRedes && (
              <section aria-labelledby="redes">
                <h2 id="redes" className="eyebrow">
                  Redes
                </h2>
                <Redes redes={a.redes} className="mt-2 flex-col !gap-y-0" />
              </section>
            )}
          </aside>
        )}
      </Container>
    </>
  )
}
