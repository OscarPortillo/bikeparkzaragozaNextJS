'use client'

/* eslint-disable @next/next/no-img-element -- vista previa local (blob:) */
import Link from 'next/link'
import { useActionState, useEffect, useRef, useState } from 'react'

import { enviarRecuerdo, type RecuerdoState } from '@/app/(frontend)/_actions/recuerdos'
import { FOTO_LADO_MAX, FOTO_MAX_BYTES, FOTO_TIPOS, MENSAJE_MAX } from '@/lib/forms/recuerdos'
import { paths } from '@/lib/paths'

import { AntiSpam, Checkbox, FormMessage, TextArea, TextField, useFocusFirstError } from './fields'

const initial: RecuerdoState = { status: 'idle' }

/**
 * Reduce la foto en el navegador (lado mayor ≤ 2000 px, JPEG). Así sube rápido
 * desde el móvil. Devuelve null si el archivo no se puede leer como imagen; si
 * falla solo la reducción, se envía el original y el servidor valida.
 */
async function reducir(file: File): Promise<File | null> {
  let bmp: ImageBitmap
  try {
    bmp = await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch {
    return null
  }
  try {
    const scale = Math.min(1, FOTO_LADO_MAX / Math.max(bmp.width, bmp.height))
    if (scale === 1 && file.size < 1.5 * 1024 * 1024) return file
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bmp.width * scale)
    canvas.height = Math.round(bmp.height * scale)
    canvas.getContext('2d')?.drawImage(bmp, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.85))
    return blob
      ? new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' })
      : file
  } catch {
    return file
  }
}

export function RecuerdoForm({ nombreWilly }: { nombreWilly: string }) {
  const [state, action, pending] = useActionState(enviarRecuerdo, initial)
  const form = useRef<HTMLFormElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [fileName, setFileName] = useState<string | null>(null)
  const [fotoError, setFotoError] = useState<string | null>(null)
  const [preparando, setPreparando] = useState(false)
  // La foto elegida (ya reducida). React vacía el <input type="file"> tras cada envío,
  // también cuando vuelve con errores: sin esto, al corregir y reenviar se perdía la foto
  // aunque la vista previa siguiera en pantalla.
  const fotoElegida = useRef<File | null>(null)
  useFocusFirstError(form, state)

  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview])

  const v = state.values ?? {}
  const e = state.errors ?? {}

  if (state.status === 'ok') return <FormMessage status="ok" message={state.message} />

  const onFoto = async (ev: React.ChangeEvent<HTMLInputElement>) => {
    setFotoError(null)
    fotoElegida.current = null
    const file = ev.target.files?.[0]
    if (!file) {
      setFileName(null)
      return setPreview(null)
    }
    if (!FOTO_TIPOS.includes(file.type)) {
      ev.target.value = ''
      setPreview(null)
      setFileName(null)
      return setFotoError('La foto debe ser JPG, PNG o WebP.')
    }
    setPreparando(true)
    const small = await reducir(file)
    setPreparando(false)
    if (!small) {
      ev.target.value = ''
      setPreview(null)
      setFileName(null)
      return setFotoError('No se puede abrir ese archivo como foto. Prueba con otra.')
    }
    if (small.size > FOTO_MAX_BYTES) {
      ev.target.value = ''
      setPreview(null)
      setFileName(null)
      return setFotoError('La foto pesa demasiado (máximo 8 MB).')
    }
    if (small !== file) {
      const dt = new DataTransfer()
      dt.items.add(small)
      ev.target.files = dt.files
    }
    fotoElegida.current = small
    setPreview(URL.createObjectURL(small))
    setFileName(file.name)
  }

  const quitarFoto = () => {
    if (input.current) input.current.value = ''
    fotoElegida.current = null
    setPreview(null)
    setFotoError(null)
    setFileName(null)
    input.current?.focus()
  }

  const enviar = (fd: FormData) => {
    const enInput = fd.get('foto')
    if (fotoElegida.current && !(enInput instanceof File && enInput.size > 0)) {
      fd.set('foto', fotoElegida.current)
    }
    action(fd)
  }

  const errFoto = fotoError ?? e.foto

  return (
    <form ref={form} action={enviar} noValidate className="relative grid gap-6">
      <AntiSpam />
      <TextField
        name="nombre"
        label="Tu nombre"
        required
        autoComplete="name"
        maxLength={80}
        defaultValue={v.nombre}
        error={e.nombre}
        hint="Se publicará junto a tu recuerdo."
      />
      <TextArea
        name="mensaje"
        label={`Tu recuerdo de ${nombreWilly}`}
        required
        rows={8}
        maxLength={MENSAJE_MAX}
        defaultValue={v.mensaje}
        error={e.mensaje}
      />

      <div>
        <p id="foto-titulo" className="font-medium">
          Foto <span className="font-normal text-stone-600">(opcional)</span>
        </p>
        <p id="foto-hint" className="mt-1.5 text-sm text-stone-600">
          JPG, PNG o WebP. Envía solo fotos que tengas derecho a compartir.
        </p>
        {/* Input nativo oculto (sigue siendo accesible con teclado) + botón propio en español. */}
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          <input
            ref={input}
            id="foto"
            name="foto"
            type="file"
            accept={FOTO_TIPOS.join(',')}
            onChange={onFoto}
            aria-labelledby="foto-titulo foto-boton"
            aria-invalid={errFoto ? true : undefined}
            aria-describedby={['foto-hint', errFoto && 'foto-error'].filter(Boolean).join(' ')}
            className="peer sr-only"
          />
          <label
            id="foto-boton"
            htmlFor="foto"
            className="border-ink hover:bg-ink hover:text-paper peer-focus-visible:outline-accent inline-flex min-h-11 cursor-pointer items-center border px-4 text-sm font-semibold peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2"
          >
            {preview ? 'Cambiar foto' : 'Elegir foto'}
          </label>
          <span className="text-sm text-stone-600">{fileName ?? 'Ninguna foto elegida'}</span>
        </div>
        {preparando && <p className="mt-2 text-sm text-stone-600">Preparando la foto…</p>}
        {preview && (
          <div className="mt-4 flex items-end gap-4">
            <img
              src={preview}
              alt="Vista previa de la foto elegida"
              className="h-28 w-28 border border-stone-300 object-cover"
            />
            <button type="button" onClick={quitarFoto} className="link min-h-11 text-sm">
              Quitar foto
            </button>
          </div>
        )}
        {errFoto && (
          <p id="foto-error" className="text-status-closed mt-1.5 text-sm font-medium">
            {errFoto}
          </p>
        )}
      </div>

      <div className="border border-stone-300 bg-white/70 p-4 text-sm text-stone-700">
        <p>
          Tu recuerdo no se publica hasta que lo revisemos. Si se aprueba, se mostrarán tu nombre,
          tu mensaje y la foto si la envías. No pedimos email ni otros datos de contacto.
        </p>
      </div>

      <Checkbox name="consentimiento" required error={e.consentimiento}>
        Acepto que se publiquen en esta web mi nombre, mi recuerdo y la foto (si la envío), y he
        leído la{' '}
        <Link href={paths.privacidad} className="link">
          política de privacidad
        </Link>
        .
      </Checkbox>

      <FormMessage status={state.status} message={state.message} />
      <button
        type="submit"
        disabled={pending || preparando}
        className="bg-ink text-paper hover:bg-accent-strong inline-flex min-h-12 items-center justify-center justify-self-start px-8 text-sm font-semibold tracking-[0.12em] uppercase transition-colors disabled:opacity-60"
      >
        {pending ? 'Enviando…' : 'Enviar recuerdo'}
      </button>
    </form>
  )
}
