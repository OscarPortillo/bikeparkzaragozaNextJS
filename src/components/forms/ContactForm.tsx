'use client'

import Link from 'next/link'
import { useActionState, useRef } from 'react'

import { type ContactoState, enviarContacto } from '@/app/(frontend)/_actions/contacto'
import { paths } from '@/lib/paths'

import { AntiSpam, Checkbox, FormMessage, TextArea, TextField, useFocusFirstError } from './fields'

const initial: ContactoState = { status: 'idle' }

export function ContactForm() {
  const [state, action, pending] = useActionState(enviarContacto, initial)
  const form = useRef<HTMLFormElement>(null)
  useFocusFirstError(form, state)
  const v = state.values ?? {}
  const e = state.errors ?? {}

  if (state.status === 'ok') return <FormMessage status="ok" message={state.message} />

  return (
    <form ref={form} action={action} noValidate className="relative grid gap-6">
      <AntiSpam />
      <TextField
        name="nombre"
        label="Nombre"
        required
        autoComplete="name"
        maxLength={80}
        defaultValue={v.nombre}
        error={e.nombre}
      />
      <TextField
        name="email"
        label="Email"
        type="email"
        required
        autoComplete="email"
        maxLength={200}
        defaultValue={v.email}
        error={e.email}
      />
      <TextArea
        name="mensaje"
        label="Mensaje"
        required
        maxLength={5000}
        defaultValue={v.mensaje}
        error={e.mensaje}
      />
      <Checkbox name="privacidad" required error={e.privacidad}>
        He leído la{' '}
        <Link href={paths.privacidad} className="link">
          política de privacidad
        </Link>{' '}
        y acepto que se usen mis datos para responder a este mensaje.
      </Checkbox>
      <FormMessage status={state.status} message={state.message} />
      <button
        type="submit"
        disabled={pending}
        className="bg-ink text-paper hover:bg-accent-strong inline-flex min-h-12 items-center justify-center justify-self-start px-8 text-sm font-semibold tracking-[0.12em] uppercase transition-colors disabled:opacity-60"
      >
        {pending ? 'Enviando…' : 'Enviar mensaje'}
      </button>
    </form>
  )
}
