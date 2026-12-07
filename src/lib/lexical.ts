/** Utilidades mínimas para rich text de Lexical (seed y comprobaciones de vacío). */

type LexicalNode = { type?: string; text?: string; children?: LexicalNode[] }
export type LexicalDoc = { root: LexicalNode & { [k: string]: unknown } }

const textNode = (text: string): LexicalNode =>
  ({
    type: 'text',
    text,
    format: 0,
    style: '',
    mode: 'normal',
    detail: 0,
    version: 1,
  }) as LexicalNode

/** Trozo de párrafo: texto o enlace (se abre en pestaña nueva). */
export type Inline = string | { text: string; url: string }

export const enlace = (text: string, url: string): Inline => ({ text, url })

const inlineNode = (part: Inline): LexicalNode =>
  typeof part === 'string'
    ? textNode(part)
    : ({
        type: 'link',
        version: 3,
        format: '',
        indent: 0,
        direction: 'ltr',
        fields: { linkType: 'custom', newTab: true, url: part.url },
        children: [textNode(part.text)],
      } as LexicalNode)

const paragraph = (content: string | Inline[]): LexicalNode =>
  ({
    type: 'paragraph',
    format: '',
    indent: 0,
    version: 1,
    direction: 'ltr',
    textFormat: 0,
    textStyle: '',
    children: (typeof content === 'string' ? [content] : content).map(inlineNode),
  }) as LexicalNode

const bulletList = (items: string[]): LexicalNode =>
  ({
    type: 'list',
    listType: 'bullet',
    tag: 'ul',
    start: 1,
    format: '',
    indent: 0,
    version: 1,
    direction: 'ltr',
    children: items.map((text, i) => ({
      type: 'listitem',
      value: i + 1,
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      children: [textNode(text)],
    })),
  }) as LexicalNode

const lexicalRoot = (children: LexicalNode[]): LexicalDoc => ({
  root: { type: 'root', format: '', indent: 0, version: 1, direction: 'ltr', children },
})

/** Documento con un párrafo por cada texto. */
export const lexicalParagraphs = (...texts: string[]): LexicalDoc =>
  lexicalRoot(texts.map(paragraph))

/**
 * Documento de párrafos y listas: un texto es un párrafo; un array, una lista con
 * viñetas; `{ parrafo: [...] }`, un párrafo con enlaces.
 */
export const lexicalBlocks = (
  ...blocks: (string | string[] | { parrafo: Inline[] })[]
): LexicalDoc =>
  lexicalRoot(
    blocks.map((b) =>
      typeof b === 'string'
        ? paragraph(b)
        : Array.isArray(b)
          ? bulletList(b)
          : paragraph(b.parrafo),
    ),
  )

const textOf = (node: LexicalNode | undefined): string =>
  !node ? '' : (node.text ?? '') + (node.children ?? []).map(textOf).join('')

/** true si el rich text no tiene texto ni nodos con contenido propio (imágenes, etc.). */
export const isRichTextEmpty = (value: unknown): boolean => {
  const root = (value as LexicalDoc | null | undefined)?.root
  if (!root?.children?.length) return true
  const hasNonText = (n: LexicalNode): boolean =>
    !['paragraph', 'text', 'linebreak', 'root'].includes(n.type ?? '') ||
    (n.children ?? []).some(hasNonText)
  return !textOf(root).trim() && !root.children.some(hasNonText)
}
