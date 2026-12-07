import type { Metadata } from 'next'
import Link from 'next/link'

import { Dato, Email, LegalPage } from '@/components/legal/LegalPage'
import { SITE_URL } from '@/lib/env'
import { LEGAL_ACTUALIZADO } from '@/lib/legal'
import { paths } from '@/lib/paths'
import { getAjustes } from '@/lib/queries'

export const metadata: Metadata = {
  title: 'Aviso legal',
  description: 'Quién está detrás de esta web y condiciones de uso.',
}

export default async function AvisoLegalPage() {
  const a = await getAjustes()
  const web = new URL(SITE_URL).host

  return (
    <LegalPage title="Aviso legal" actualizado={LEGAL_ACTUALIZADO}>
      <h2>Quién está detrás de esta web</h2>
      <p>
        En cumplimiento del artículo 10 de la Ley 34/2002, de servicios de la sociedad de la
        información y de comercio electrónico (LSSI-CE), estos son los datos del titular de{' '}
        <strong>{web}</strong>:
      </p>
      <ul>
        <li>
          Titular: <Dato value={a.titular} que="titular de la web" />
        </li>
        <li>
          NIF / CIF: <Dato value={a.nif} que="NIF/CIF del titular" />
        </li>
        <li>
          Domicilio: <Dato value={a.domicilioLegal} que="domicilio a efectos legales" />
        </li>
        <li>
          Email: <Email value={a.emailLegal} que="email legal (Ajustes → Datos legales)" />
        </li>
      </ul>

      <h2>Para qué sirve esta web</h2>
      <p>
        {a.nombre} es una web en recuerdo de Willy que informa sobre el parque: su estado, horario,
        normas, ubicación, noticias y fotos, y recoge los recuerdos que quiera compartir quien lo
        conoció. No vende productos ni servicios.
      </p>

      <h2>Uso del parque</h2>
      <p>
        La información sobre horarios, estado del parque y avisos se publica con la mayor exactitud
        posible, pero puede cambiar sin previo aviso. El uso del parque es responsabilidad de cada
        persona y está sujeto a sus <Link href={paths.normas}>normas</Link>. El titular no se
        responsabiliza de los daños derivados del uso de las instalaciones ni de decisiones tomadas
        a partir de la información de esta web.
      </p>

      <h2>Textos, fotos y marca</h2>
      <p>
        Los textos, fotografías, logotipos y diseño de esta web pertenecen al titular o a sus
        autores, y no se pueden copiar ni reutilizar sin su permiso, salvo para uso personal y sin
        ánimo de lucro citando la fuente.
      </p>
      <p>
        Los recuerdos y fotos del <Link href={paths.recuerdos}>libro de recuerdos</Link> siguen
        siendo de quien los envía. Al enviarlos, esa persona da permiso para publicarlos en esta web
        y declara que tiene derecho a compartirlos (por ejemplo, que la foto es suya o que quien
        sale en ella está de acuerdo).
      </p>

      <h2>Contenido que envía el público</h2>
      <p>
        Todo lo que se envía al libro de recuerdos se revisa antes de publicarse. El titular puede
        no publicar, o retirar después, cualquier contenido que sea ofensivo, falso, ajeno al
        homenaje o que vulnere derechos de terceros. Si algo publicado te afecta, escríbenos y lo
        revisaremos.
      </p>

      <h2>Enlaces a otras webs</h2>
      <p>
        Esta web enlaza a servicios externos (por ejemplo, Google Maps, YouTube o redes sociales).
        El titular no controla esos sitios ni responde de su contenido o de cómo tratan tus datos.
      </p>

      <h2>Privacidad y cookies</h2>
      <p>
        Cómo se tratan tus datos se explica en la{' '}
        <Link href={paths.privacidad}>política de privacidad</Link>, y qué se guarda en tu
        dispositivo, en la <Link href={paths.cookies}>política de cookies</Link>.
      </p>

      <h2>Legislación aplicable</h2>
      <p>
        Este aviso legal se rige por la legislación española. Para cualquier conflicto, las partes
        se someten a los juzgados y tribunales que correspondan conforme a la ley.
      </p>
    </LegalPage>
  )
}
