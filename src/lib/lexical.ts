/** Utilidades mínimas para rich text de Lexical (seed y comprobaciones de vacío). */

type LexicalNode = { type?: string; text?: string; children?: LexicalNode[] }
export type LexicalDoc = { root: LexicalNode & { [k: string]: unknown } }

/** Documento con un párrafo por cada texto. */
export const lexicalParagraphs = (...texts: string[]): LexicalDoc => ({
  root: {
    type: 'root',
    format: '',
    indent: 0,
    version: 1,
    direction: 'ltr',
    children: texts.map((text) => ({
      type: 'paragraph',
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      textFormat: 0,
      textStyle: '',
      children: [
        { type: 'text', text, format: 0, style: '', mode: 'normal', detail: 0, version: 1 },
      ],
    })) as LexicalNode[],
  },
})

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
