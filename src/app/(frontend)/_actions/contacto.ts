'use server'

import { getClientIp, hashIp } from '@/lib/forms/ip'
import { rateLimit } from '@/lib/forms/rate-limit'
import {
  checkEmail,
  checkText,
  escapeHtml,
  type FieldErrors,
  type FormState,
  looksLikeSpam,
  str,
} from '@/lib/forms/validation'
import { getPayloadClient } from '@/lib/payload'

export type ContactoField = 'nombre' | 'email' | 'mensaje' | 'privacidad'
export type ContactoState = FormState<ContactoField>

const OK: ContactoState = {
  status: 'ok',
  message: 'Mensaje enviado. Gracias por escribir: te responderemos por email.',
}

export async function enviarContacto(_prev: ContactoState, fd: FormData): Promise<ContactoState> {
  // Al spam se le responde como si todo hubiera ido bien, sin enviar nada.
  if (looksLikeSpam(fd)) return OK

  const values = { nombre: str(fd, 'nombre'), email: str(fd, 'email'), mensaje: str(fd, 'mensaje') }
  const errors: FieldErrors<ContactoField> = {
    nombre: checkText(values.nombre, 'tu nombre', 2, 80),
    email: checkEmail(values.email),
    mensaje: checkText(values.mensaje, 'tu mensaje', 10, 5000),
    privacidad: fd.get('privacidad')
      ? undefined
      : 'Necesitamos que aceptes la política de privacidad.',
  }
  if (Object.values(errors).some(Boolean)) {
    return { status: 'error', message: 'Revisa los campos marcados.', errors, values }
  }

  const ipHash = hashIp(await getClientIp())
  if (!rateLimit(`contacto:${ipHash}`, 3, 10 * 60 * 1000)) {
    return {
      status: 'error',
      message: 'Has enviado varios mensajes seguidos. Espera unos minutos y vuelve a intentarlo.',
      values,
    }
  }

  const payload = await getPayloadClient()
  const ajustes = await payload.findGlobal({ slug: 'ajustes', depth: 0 })
  if (!ajustes.emailContacto) {
    payload.logger.error('Contacto: falta el email de contacto en Ajustes.')
    return { status: 'error', message: 'El formulario no está disponible ahora mismo.', values }
  }

  try {
    await payload.sendEmail({
      to: ajustes.emailContacto,
      replyTo: `${values.nombre.replace(/[<>"\r\n]/g, '')} <${values.email}>`,
      subject: `[Web] Mensaje de ${values.nombre.replace(/[\r\n]/g, ' ')}`,
      text: `Nombre: ${values.nombre}\nEmail: ${values.email}\n\n${values.mensaje}\n\n— Enviado desde el formulario de contacto de la web.`,
      html: `<p><strong>Nombre:</strong> ${escapeHtml(values.nombre)}<br><strong>Email:</strong> ${escapeHtml(values.email)}</p><p style="white-space:pre-wrap">${escapeHtml(values.mensaje)}</p><p style="color:#6b6359;font-size:13px">Enviado desde el formulario de contacto de la web. Responde a este correo para contestar.</p>`,
    })
  } catch (err) {
    payload.logger.error({ msg: 'Contacto: error al enviar el correo', err })
    return {
      status: 'error',
      message: 'No hemos podido enviar el mensaje. Inténtalo de nuevo más tarde.',
      values,
    }
  }
  return OK
}
