'use client'

import { type ReactNode, type RefObject, useEffect, useRef } from 'react'

const input =
  'mt-2 block w-full border border-stone-400 bg-white px-3 py-3 text-base text-ink placeholder:text-stone-500 focus:border-ink focus:outline-none focus-visible:outline-3 focus-visible:outline-offset-1 aria-[invalid=true]:border-status-closed'

type Base = { name: string; label: string; error?: string; hint?: ReactNode; required?: boolean }

function Help({ name, error, hint }: Pick<Base, 'name' | 'error' | 'hint'>) {
  return (
    <>
      {hint && (
        <p id={`${name}-hint`} className="mt-1.5 text-sm text-stone-600">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${name}-error`} className="text-status-closed mt-1.5 text-sm font-medium">
          {error}
        </p>
      )}
    </>
  )
}

const describedBy = (name: string, error?: string, hint?: ReactNode) =>
  [hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(' ') || undefined

const Label = ({ name, label, required }: Pick<Base, 'name' | 'label' | 'required'>) => (
  <label htmlFor={name} className="block font-medium">
    {label}
    {!required && <span className="font-normal text-stone-600"> (opcional)</span>}
  </label>
)

export function TextField({
  type = 'text',
  defaultValue,
  autoComplete,
  maxLength,
  ...p
}: Base & { type?: string; defaultValue?: string; autoComplete?: string; maxLength?: number }) {
  return (
    <div>
      <Label {...p} />
      <input
        id={p.name}
        name={p.name}
        type={type}
        defaultValue={defaultValue}
        autoComplete={autoComplete}
        // Ni corrector ni mayúscula automática en emails.
        spellCheck={type === 'email' ? false : undefined}
        autoCapitalize={type === 'email' ? 'off' : undefined}
        maxLength={maxLength}
        required={p.required}
        aria-invalid={p.error ? true : undefined}
        aria-describedby={describedBy(p.name, p.error, p.hint)}
        className={input}
      />
      <Help {...p} />
    </div>
  )
}

export function TextArea({
  defaultValue,
  rows = 6,
  maxLength,
  ...p
}: Base & { defaultValue?: string; rows?: number; maxLength?: number }) {
  return (
    <div>
      <Label {...p} />
      <textarea
        id={p.name}
        name={p.name}
        rows={rows}
        defaultValue={defaultValue}
        maxLength={maxLength}
        required={p.required}
        aria-invalid={p.error ? true : undefined}
        aria-describedby={describedBy(p.name, p.error, p.hint)}
        className={`${input} resize-y`}
      />
      <Help {...p} />
    </div>
  )
}

export function Checkbox({
  name,
  children,
  error,
  required,
}: {
  name: string
  children: ReactNode
  error?: string
  required?: boolean
}) {
  return (
    <div>
      <div className="flex items-start gap-3">
        <input
          id={name}
          name={name}
          type="checkbox"
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${name}-error` : undefined}
          className="accent-accent mt-0.5 h-6 w-6 shrink-0"
        />
        <label htmlFor={name} className="text-stone-800">
          {children}
        </label>
      </div>
      {error && (
        <p id={`${name}-error`} className="text-status-closed mt-1.5 text-sm font-medium">
          {error}
        </p>
      )}
    </div>
  )
}

/**
 * Campo trampa para bots (oculto a personas y a lectores de pantalla) y hora de
 * carga del formulario, que se fija en el navegador (evita desajustes de hidratación).
 */
export function AntiSpam() {
  const t = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (t.current) t.current.value = String(Date.now())
  }, [])
  return (
    <>
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="web">No rellenes este campo</label>
        <input id="web" name="web" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <input ref={t} type="hidden" name="t" defaultValue="" />
    </>
  )
}

export function FormMessage({
  status,
  message,
}: {
  status: 'idle' | 'ok' | 'error'
  message?: string
}) {
  return (
    <div role="status" aria-live="polite" className="empty:hidden">
      {message && status !== 'idle' && (
        <p
          className={`border-l-4 px-4 py-3 ${status === 'ok' ? 'border-status-open text-status-open bg-white' : 'border-status-closed text-status-closed bg-white'} font-medium`}
        >
          {message}
        </p>
      )}
    </div>
  )
}

/** Tras un envío con errores, lleva el foco al primer campo marcado (teclado y lectores de pantalla). */
export function useFocusFirstError(
  form: RefObject<HTMLFormElement | null>,
  state: { status: string; errors?: object },
) {
  useEffect(() => {
    if (state.status !== 'error' || !state.errors) return
    form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [form, state])
}
