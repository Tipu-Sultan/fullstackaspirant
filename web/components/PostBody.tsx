import type { JSONContent } from '@tiptap/core'
import { Fragment, type ReactNode } from 'react'

function render(node: JSONContent): ReactNode {
  const children = node.content?.map((child, index) => <Fragment key={index}>{render(child)}</Fragment>)
  switch (node.type) {
    case 'doc': return children
    case 'heading': return node.attrs?.level === 3 ? <h3>{children}</h3> : <h2>{children}</h2>
    case 'paragraph': return <p>{children}</p>
    case 'hardBreak': return <br/>
    case 'horizontalRule': return <hr/>
    case 'blockquote': return <blockquote>{children}</blockquote>
    case 'bulletList': return <ul>{children}</ul>
    case 'orderedList': return <ol>{children}</ol>
    case 'listItem': return <li>{children}</li>
    case 'codeBlock': return <pre tabIndex={0}><code>{children}</code></pre>
    case 'table': return <div className="tableScroll" tabIndex={0}><table><tbody>{children}</tbody></table></div>
    case 'tableRow': return <tr>{children}</tr>
    case 'tableHeader': return <th scope="col">{children}</th>
    case 'tableCell': return <td>{children}</td>
    case 'video': {
      const id = node.attrs?.id
      return /^[\w-]{11}$/.test(id || '') ? <iframe loading="lazy" title="Embedded YouTube video"
        referrerPolicy="strict-origin-when-cross-origin" allowFullScreen
        src={'https://www.youtube-nocookie.com/embed/' + id}/> : null
    }
    case 'image': {
      const src = node.attrs?.src
      if (typeof src !== 'string' || !src.startsWith('https://res.cloudinary.com/')) return null
      return <figure><img alt={node.attrs?.alt || ''} src={src} loading="lazy" decoding="async"
        srcSet={[480,800,1200,1600].map(w => src.replace('w_1600','w_' + w) + ' ' + w + 'w').join(', ')}
        sizes="(max-width: 840px) 92vw, 760px"/></figure>
    }
    case 'text': return node.marks?.reduce<ReactNode>((text, mark) => {
      switch (mark.type) {
        case 'bold': return <strong>{text}</strong>
        case 'italic': return <em>{text}</em>
        case 'strike': return <s>{text}</s>
        case 'underline': return <u>{text}</u>
        case 'code': return <code>{text}</code>
        default: return text
      }
    }, node.text) ?? node.text
    default: return null
  }
}

export default function PostBody({ document, body }: { document?: JSONContent | null, body: string[] }) {
  return <div className="reading">
    {document ? render(document) : body.map((text, i) => <p key={i}>{text}</p>)}
  </div>
}
