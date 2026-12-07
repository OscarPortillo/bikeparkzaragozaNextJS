import type { Metadata } from 'next'
import Link from 'next/link'

import { Dato, Email, Externo, LegalPage } from '@/components/legal/LegalPage'
import { EDAD_CONSENTIMIENTO, LEGAL_ACTUALIZADO } from '@/lib/legal'
import { paths } from '@/lib/paths'
import { getAjustes } from '@/lib/queries'

export const metadata: Metadata = {
  title: 'Política de privacidad',
  description: 'Qué datos se recogen en esta web, para qué y cómo ejercer tus derechos.',
}

export default async function PrivacidadPage() {
  const a = await getAjustes()
  const email = <Email value={a.emailLegal} que="email legal (Ajustes → Datos legales)" />

  return (
    <LegalPage
      title="Privacidad"
      actualizado={LEGAL_ACTUALIZADO}
      intro={
        <p>
          Esta web recoge los mínimos datos posibles: solo los que escribes tú en el formulario de
          contacto o en el libro de recuerdos. No hay publicidad, ni analítica, ni seguimiento.
        </p>
      }
    >
      <h2>Responsable</h2>
      <ul>
        <li>
          Responsable: <Dato value={a.titular} que="titular de la web" />
        </li>
        <li>
          NIF / CIF: <Dato value={a.nif} que="NIF/CIF del titular" />
        </li>
        <li>
          Domicilio: <Dato value={a.domicilioLegal} que="domicilio a efectos legales" />
        </li>
        <li>Email para temas de privacidad: {email}</li>
      </ul>

      <h2>Formulario de contacto</h2>
      <ul>
        <li>
          <strong>Qué datos:</strong> tu nombre, tu email y el mensaje que escribas.
        </li>
        <li>
          <strong>Para qué:</strong> solo para leer tu mensaje y responderte.
        </li>
        <li>
          <strong>Base legal:</strong> tu consentimiento, que das al marcar la casilla antes de
          enviar (art. 6.1.a del RGPD).
        </li>
        <li>
          <strong>Dónde se guardan:</strong> el mensaje no se guarda en la web: se envía por email
          al buzón del parque.
        </li>
        <li>
          <strong>Cuánto tiempo:</strong> el necesario para atender tu consulta. Después se borra,
          salvo que haga falta conservarlo por una obligación legal.
        </li>
      </ul>

      <h2>Libro de recuerdos</h2>
      <ul>
        <li>
          <strong>Qué datos:</strong> el nombre con el que firmas, tu recuerdo y, si la envías, una
          foto.
        </li>
        <li>
          <strong>Para qué:</strong> publicarlos en el{' '}
          <Link href={paths.recuerdos}>libro de recuerdos</Link> de esta web, después de revisarlos.
          Lo publicado puede verlo cualquier persona en internet.
        </li>
        <li>
          <strong>Base legal:</strong> tu consentimiento, que das al marcar la casilla antes de
          enviar (art. 6.1.a del RGPD).
        </li>
        <li>
          <strong>Cuánto tiempo:</strong> mientras la web siga en línea o hasta que nos pidas
          retirarlo. Lo que no se publica se borra tras revisarlo.
        </li>
        <li>
          <strong>Un consejo:</strong> firma solo con el nombre que quieras que se vea y no incluyas
          datos de otras personas (teléfonos, direcciones…). Si en tu foto sale alguien más,
          asegúrate de que está de acuerdo.
        </li>
      </ul>

      <h2>Protección contra el spam</h2>
      <p>
        Para evitar envíos masivos, al usar los formularios se calcula una huella cifrada de tu
        dirección IP. No se guarda la IP, y la huella no permite saber cuál era. En el formulario de
        contacto la huella solo se usa unos minutos; en el libro de recuerdos se guarda junto al
        recuerdo para limitar los envíos por día. La base legal es el interés legítimo en proteger
        la web frente a abusos (art. 6.1.f del RGPD).
      </p>

      <h2>Quién más accede a los datos</h2>
      <p>
        No se ceden datos a nadie, salvo obligación legal. Para que la web funcione intervienen
        proveedores que tratan los datos solo por cuenta del titular y siguiendo sus instrucciones:
      </p>
      <ul>
        <li>El proveedor de alojamiento de la web y de su base de datos.</li>
        <li>El servicio de correo que entrega los mensajes del formulario de contacto.</li>
        <li>Cloudflare, que almacena las fotos de la web.</li>
      </ul>
      <p>
        Algunos de estos proveedores, como Cloudflare, pueden tratar datos fuera del Espacio
        Económico Europeo. En ese caso lo hacen con las garantías del RGPD, como el Marco de
        Privacidad de Datos UE-EE. UU. o las cláusulas contractuales tipo de la Comisión Europea.
      </p>

      <h2>Servicios de terceros al navegar</h2>
      <ul>
        <li>
          <strong>Mapa de la página de ubicación:</strong> se carga desde OpenStreetMap, que recibe
          tu dirección IP para enviarte las imágenes del mapa (
          <Externo href="https://osmfoundation.org/wiki/Privacy_Policy">
            su política de privacidad
          </Externo>
          ).
        </li>
        <li>
          <strong>Vídeos de la galería:</strong> no se carga nada de YouTube hasta que pulsas
          reproducir. A partir de ese momento, Google recibe tus datos de navegación según{' '}
          <Externo href="https://policies.google.com/privacy">su política de privacidad</Externo>.
        </li>
      </ul>
      <p>
        Más detalles en la <Link href={paths.cookies}>política de cookies</Link>.
      </p>

      <h2>Menores</h2>
      <p>
        Si tienes menos de {EDAD_CONSENTIMIENTO} años, pide a tu madre, padre o tutor que envíe el
        formulario por ti o que te dé permiso antes de hacerlo.
      </p>

      <h2>Tus derechos</h2>
      <p>Puedes pedir en cualquier momento:</p>
      <ul>
        <li>Ver qué datos tuyos tenemos (acceso).</li>
        <li>Corregirlos (rectificación).</li>
        <li>Borrarlos o retirar tu recuerdo de la web (supresión).</li>
        <li>Que dejemos de usarlos o los limitemos (oposición y limitación).</li>
        <li>Recibirlos en un formato que puedas llevarte (portabilidad).</li>
        <li>
          Retirar tu consentimiento. No afecta a lo hecho antes de retirarlo, pero lo que esté
          publicado se quitará.
        </li>
      </ul>
      <p>
        Escribe a {email} indicando qué necesitas y, si es sobre un recuerdo, con qué nombre lo
        firmaste. Te responderemos en un plazo máximo de un mes.
      </p>
      <p>
        Si crees que no hemos atendido bien tu petición, puedes reclamar ante la{' '}
        <Externo href="https://www.aepd.es">Agencia Española de Protección de Datos</Externo>.
      </p>

      <h2>Normativa</h2>
      <p>
        Esta política sigue el Reglamento (UE) 2016/679 (RGPD) y la Ley Orgánica 3/2018 de
        Protección de Datos Personales y garantía de los derechos digitales (LOPDGDD).
      </p>
    </LegalPage>
  )
}
