import 'server-only'

import { createHmac } from 'node:crypto'
import { headers } from 'next/headers'

/** IP del cliente detrás del proxy de Hostinger / Cloudflare. */
export async function getClientIp(): Promise<string> {
  const h = await headers()
  return (
    h.get('cf-connecting-ip') ||
    h.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    h.get('x-real-ip') ||
    'desconocida'
  )
}

/**
 * Hash HMAC de la IP: sirve para limitar envíos sin guardar la IP en claro.
 * No es reversible sin el secreto del servidor.
 */
export const hashIp = (ip: string) =>
  createHmac('sha256', process.env.PAYLOAD_SECRET || 'sin-secreto')
    .update(`ip:${ip}`)
    .digest('hex')
