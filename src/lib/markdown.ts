import { marked } from 'marked'

marked.setOptions({
  gfm: true,
  breaks: true,
})

/**
 * CommonMark treats `**text）**字` (bold ending with CJK punctuation followed directly
 * by a CJK character) as non-right-flanking, leaving raw asterisks visible.
 * Pre-converting inline `**...**` spans into `<strong>...</strong>` guarantees
 * consistent bold rendering across Chinese/punctuation combinations.
 */
function fixCjkBold(source: string): string {
  return source.replace(/\*\*([^*\n]+?)\*\*/g, '<strong>$1</strong>')
}

export function renderMarkdown(source: string): string {
  return marked.parse(fixCjkBold(source), { async: false }) as string
}
