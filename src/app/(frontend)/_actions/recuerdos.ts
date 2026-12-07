'use server'

import { getClientIp, hashIp } from '@/lib/forms/ip'
import { rateLimit } from '@/lib/forms/rate-limit'
import {
  checkText,
  type FieldErrors,
  type FormState,
  looksLikeSpam,
  str,
} from '@/lib/forms/validation'
import { SITE_URL } from '@/lib/env'
import { getPayloadClient } from '@/lib/payload'
import { FOTO_MAX_BYTES, FOTO_TIPOS, MENSAJE_MAX } from '@/lib/forms/recuerdos'

export type RecuerdoField = 'nombre' | 'mensaje' | 'foto' | 'consentimiento'
export type RecuerdoState = FormState<RecuerdoField>

/** Máximo de recuerdos por IP en 24 h (persistente, en base de datos). */
const MAX_DIA = 5

const OK: RecuerdoState = {
  status: 'ok',
  message:
    'Gracias. Hemos recibido tu recuerdo: lo revisaremos y aparecerá aquí cuando esté publicado.',
}

export async function enviarRecuerdo(_prev: RecuerdoState, fd: FormData): Promise<RecuerdoState> {
  if (looksLikeSpam(fd)) return OK

  const values = { nombre: str(fd, 'nombre'), mensaje: str(fd, 'mensaje') }
  const file = fd.get('foto')
  const foto = file instanceof File && file.size > 0 ? file : null

  const errors: FieldErrors<RecuerdoField> = {
    nombre: checkText(values.nombre, 'tu nombre', 2, 80),
    mensaje: checkText(values.mensaje, 'tu recuerdo', 10, MENSAJE_MAX),
    consentimiento: fd.get('consentimiento')
      ? undefined
      : 'Necesitamos tu permiso para publicarlo.',
    foto: !foto
      ? undefined
      : !FOTO_TIPOS.includes(foto.type)
        ? 'La foto debe ser JPG, PNG o WebP.'
        : foto.size > FOTO_MAX_BYTES
          ? 'La foto pesa demasiado (máximo 8 MB).'
          : undefined,
  }
  if (Object.values(errors).some(Boolean)) {
    return { status: 'error', message: 'Revisa los campos marcados.', errors, values }
  }

  const ipHash = hashIp(await getClientIp())
  const tooMany = {
    status: 'error' as const,
    message: 'Has enviado varios recuerdos seguidos. Inténtalo de nuevo más tarde.',
    values,
  }
  if (!rateLimit(`recuerdo:${ipHash}`, 3, 10 * 60 * 1000)) return tooMany

  const payload = await getPayloadClient()
  const desde = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  const { totalDocs } = await payload.count({
    collection: 'recuerdos',
    where: { and: [{ ipHash: { equals: ipHash } }, { createdAt: { greater_than: desde } }] },
    overrideAccess: true,
  })
  if (totalDocs >= MAX_DIA) return tooMany

  let fotoId: number | null = null
  try {
    if (foto) {
      const doc = await payload.create({
        collection: 'fotos-recuerdos',
        data: { aprobada: false },
        file: {
          data: Buffer.from(await foto.arrayBuffer()),
          mimetype: foto.type,
          name: `recuerdo-${Date.now()}.${foto.type.split('/')[1]}`,
          size: foto.size,
        },
        overrideAccess: true,
      })
      fotoId = doc.id
    }
    // Siempre entra como «pendiente»: nada se publica sin aprobación en el panel.
    await payload.create({
      collection: 'recuerdos',
      data: {
        estado: 'pendiente',
        nombre: values.nombre,
        mensaje: values.mensaje,
        foto: fotoId,
        consentimiento: true,
        ipHash,
      },
      overrideAccess: true,
    })
  } catch (err) {
    payload.logger.error({ msg: 'Recuerdos: error al guardar', err })
    if (fotoId) {
      await payload
        .delete({ collection: 'fotos-recuerdos', id: fotoId, overrideAccess: true })
        .catch(() => {})
    }
    const msg = foto
      ? 'No hemos podido guardar tu recuerdo. Prueba de nuevo o envíalo sin foto.'
      : 'No hemos podido guardar tu recuerdo. Inténtalo de nuevo más tarde.'
    return { status: 'error', message: msg, values }
  }

  // Aviso al admin (si hay email configurado). Un fallo aquí no afecta al envío.
  try {
    const ajustes = await payload.findGlobal({ slug: 'ajustes', depth: 0 })
    if (ajustes.emailContacto) {
      await payload.sendEmail({
        to: ajustes.emailContacto,
        subject: `[Web] Nuevo recuerdo de ${values.nombre.replace(/[\r\n]/g, ' ')} pendiente de revisar`,
        text: `${values.nombre} ha dejado un recuerdo${foto ? ' con foto' : ''} en el libro de recuerdos.\n\nRevísalo y apruébalo o recházalo aquí:\n${SITE_URL}/admin/collections/recuerdos?where[estado][equals]=pendiente`,
      })
    }
  } catch (err) {
    payload.logger.warn({ msg: 'Recuerdos: no se pudo avisar por email', err })
  }

  return OK
}
