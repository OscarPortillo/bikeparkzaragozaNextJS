'use client'

/* eslint-disable @next/next/no-img-element -- vista previa en el panel (imagen protegida por Payload) */
import { useFormFields } from '@payloadcms/ui'
import { useEffect, useState } from 'react'

type Foto = { url?: string | null; width?: number | null; height?: number | null }

/** Vista previa grande de la foto del recuerdo, para revisarla antes de aprobar. */
export function FotoRecuerdoPreview() {
  const valor = useFormFields(([fields]) => fields.foto?.value)
  const id = typeof valor === 'object' && valor ? (valor as { id?: number }).id : valor
  // Se guarda junto al id para no mostrar la foto anterior al cambiarla o quitarla.
  const [cargada, setCargada] = useState<{ id: unknown; doc: Foto | null } | null>(null)
  const foto = id && cargada?.id === id ? cargada.doc : null

  useEffect(() => {
    if (!id) return
    const ctrl = new AbortController()
    fetch(`/api/fotos-recuerdos/${id}?depth=0`, { credentials: 'include', signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((doc: Foto | null) => setCargada({ id, doc }))
      .catch(() => {})
    return () => ctrl.abort()
  }, [id])

  if (!id) {
    return <p style={{ margin: '0 0 24px', color: 'var(--theme-elevation-500)' }}>Sin foto.</p>
  }
  if (!foto?.url) return null

  return (
    <figure style={{ margin: '0 0 28px' }}>
      <a href={foto.url} target="_blank" rel="noopener noreferrer" title="Abrir a tamaño completo">
        <img
          src={foto.url}
          alt="Foto enviada con el recuerdo"
          style={{
            display: 'block',
            maxWidth: '100%',
            maxHeight: 480,
            borderRadius: 4,
            border: '1px solid var(--theme-elevation-150)',
          }}
        />
      </a>
      <figcaption style={{ marginTop: 8, fontSize: 13, color: 'var(--theme-elevation-500)' }}>
        {foto.width && foto.height ? `${foto.width} × ${foto.height} px · ` : ''}
        <a href={foto.url} target="_blank" rel="noopener noreferrer">
          Abrir a tamaño completo
        </a>
      </figcaption>
    </figure>
  )
}
