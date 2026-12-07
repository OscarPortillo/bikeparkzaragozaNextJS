import type { SerializedBlockNode, SerializedUploadNode } from '@payloadcms/richtext-lexical'
import type {
  SerializedEditorState,
  SerializedTextNode,
} from '@payloadcms/richtext-lexical/lexical'
import {
  type JSXConverter,
  type JSXConvertersFunction,
  RichText as LexicalRichText,
} from '@payloadcms/richtext-lexical/react'

import { Gallery } from '@/components/blocks/Gallery'
import { VideoEmbed } from '@/components/blocks/VideoEmbed'
import { toGalleryPhotos } from '@/lib/gallery'
import { isRichTextEmpty } from '@/lib/lexical'
import { asMedia } from '@/lib/media'
import { PENDIENTE_RE } from '@/lib/pendiente'
import type { BloqueGaleria, BloqueYoutube } from '@/payload-types'

import { MediaImage } from './MediaImage'

/**
 * Conversores propios:
 * - texto: resalta [PENDIENTE: …];
 * - fotos subidas dentro del texto: next/image (optimizadas y con su alt);
 * - bloques: vídeo de YouTube (sin cookies hasta reproducir) y galería con visor.
 * Los bloques van fuera de los estilos «prose», que deformarían la cuadrícula.
 */
const converters: JSXConvertersFunction = ({ defaultConverters }) => {
  const text = defaultConverters.text as JSXConverter<SerializedTextNode>
  return {
    ...defaultConverters,
    text: (args) => {
      const out = typeof text === 'function' ? text(args) : text
      return PENDIENTE_RE.test(args.node.text) ? <mark className="pendiente">{out}</mark> : out
    },
    upload: ({ node }: { node: SerializedUploadNode }) => {
      const media = asMedia(node.value)
      if (!media?.mimeType?.startsWith('image/')) return null
      return (
        <figure className="not-prose my-8">
          <MediaImage
            media={media}
            sizes="(min-width: 768px) 768px, 100vw"
            className="h-auto w-full"
          />
        </figure>
      )
    },
    blocks: {
      youtube: ({ node }: { node: SerializedBlockNode<BloqueYoutube> }) => (
        <div className="not-prose my-8">
          <VideoEmbed url={node.fields.url} title={node.fields.titulo} />
        </div>
      ),
      galeria: ({ node }: { node: SerializedBlockNode<BloqueGaleria> }) => {
        const fotos = toGalleryPhotos(node.fields.fotos)
        if (!fotos.length) return null
        return (
          <div className="not-prose my-8">
            <Gallery photos={fotos} label="Galería de fotos" />
          </div>
        )
      },
    },
  }
}

type Props = { data: unknown; className?: string; variant?: 'default' | 'homenaje' }

/** Rich text del CMS. Si está vacío no pinta nada (sin huecos). */
export function RichText({ data, className = '', variant = 'default' }: Props) {
  if (isRichTextEmpty(data)) return null
  const base =
    variant === 'homenaje' ? 'prose prose-lg prose-stone font-serif' : 'prose prose-stone'
  return (
    <LexicalRichText
      data={data as SerializedEditorState}
      converters={converters}
      className={`${base} prose-a:text-accent prose-headings:font-sans prose-headings:tracking-wide max-w-none ${className}`}
    />
  )
}
