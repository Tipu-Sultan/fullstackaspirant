type RichNode = {
  type: string
  text?: string
  attrs?: Record<string, string | number>
  marks?: { type: string }[]
  content?: RichNode[]
}

const blocks = ['paragraph','heading','blockquote','bulletList','orderedList','codeBlock','image','video','table','horizontalRule']
const inline = ['text','hardBreak']
const children: Record<string, string[]> = {
  doc: blocks, paragraph: inline, heading: inline, codeBlock: ['text'],
  blockquote: blocks, bulletList: ['listItem'], orderedList: ['listItem'], listItem: blocks,
  table: ['tableRow'], tableRow: ['tableCell','tableHeader'], tableCell: blocks, tableHeader: blocks
}

export function cleanDocument(value: unknown) {
  let count = 0
  function visit(item: unknown, allowed: string[], depth: number): RichNode {
    if (!item || typeof item !== 'object' || ++count > 3000 || depth > 12) throw Error()
    const { type, attrs, marks, content, text } = item as RichNode
    if (!allowed.includes(type)) throw Error()
    const node: RichNode = { type }
    if (type === 'text') {
      if (typeof text !== 'string' || !text) throw Error()
      node.text = text
      if (marks) {
        if (!Array.isArray(marks) || marks.length > 5) throw Error()
        node.marks = marks.map(mark => {
          if (!['bold','italic','code','strike','underline'].includes(mark.type)) throw Error()
          return { type: mark.type }
        })
      }
    }
    if (type === 'heading') node.attrs = { level: attrs?.level === 3 ? 3 : 2 }
    if (type === 'video') {
      const id = attrs?.id
      if (typeof id !== 'string' || !/^[\w-]{11}$/.test(id)) throw Error()
      node.attrs = { id }
    }
    if (type === 'image') {
      const src = attrs?.src
      const alt = attrs?.alt
      if (typeof src !== 'string' || !/^https:\/\/res\.cloudinary\.com\/[\w-]+\/image\/upload\/c_limit,w_1600,f_auto,q_auto\/v\d+\/aspirant\/[a-f0-9-]{36}\.(jpg|png|webp)$/.test(src) ||
          !src.startsWith('https://res.cloudinary.com/' + (process.env.CLOUDINARY_CLOUD_NAME || process.env.MY_CLOUDNARY_NAME) + '/') ||
          typeof alt !== 'string' || !alt.trim() || alt.length > 250) throw Error()
      node.attrs = { src, alt }
    }
    if (children[type]) {
      if (content !== undefined && !Array.isArray(content)) throw Error()
      const nodes = (content || []).map(child => visit(child, children[type], depth + 1))
      if (!nodes.length && !['paragraph','heading','codeBlock'].includes(type)) throw Error()
      if (type === 'tableRow' && nodes.length > 20) throw Error()
      if (type === 'table' && (nodes.length > 100 || nodes.some(row => row.content?.length !== nodes[0].content?.length))) throw Error()
      if (type === 'listItem' && nodes[0]?.type !== 'paragraph') throw Error()
      if (nodes.length) node.content = nodes
    }
    return node
  }
  try {
    const doc = visit(value, ['doc'], 0)
    return Buffer.byteLength(JSON.stringify(doc)) <= 160000 ? doc : null
  } catch {
    return null
  }
}
