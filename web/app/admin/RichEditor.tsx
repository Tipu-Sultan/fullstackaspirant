'use client'

import { useDialogs } from './Dialogs'
import { useRef, useState } from 'react'
import { Node, type JSONContent } from '@tiptap/core'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import { TableKit } from '@tiptap/extension-table'
import { Bold, Italic, Underline, Heading2, Heading3, List, ListOrdered, Quote, Code, CodeXml,
  Table, ImagePlus, Youtube, Undo2, Redo2, Pilcrow, type LucideIcon } from 'lucide-react'

const video = Node.create({
  name: 'video', group: 'block', atom: true, draggable: true,
  addAttributes: () => ({ id: { default: '' } }),
  renderHTML: ({ node }) => ['div', { class: 'embeddedClip' }, ['iframe', {
    title: 'YouTube preview', src: 'https://www.youtube-nocookie.com/embed/' + node.attrs.id,
    loading: 'lazy', allowfullscreen: 'true'
  }]]
})

const extensions = [
  StarterKit.configure({ heading: { levels: [2, 3] }, link: false }),
  Image.extend({ parseHTML: () => [] }),
  TableKit.configure({ table: { resizable: false } }), video
]

function videoId(value: string) {
  try {
    const url = new URL(value.trim())
    const host = url.hostname.replace(/^(www|m)\./, '')
    if (host === 'youtu.be') return url.pathname.split('/')[1]
    if (!['youtube.com','youtube-nocookie.com'].includes(host)) return ''
    return url.pathname === '/watch' ? url.searchParams.get('v') : url.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]+)/)?.[1]
  } catch { return '' }
}

type Props = {
  initial: JSONContent
  onChange: (doc: JSONContent, text: string) => void
  uploading: (busy: boolean) => void
}

export default function RichEditor({ initial, onChange, uploading }: Props) {
  const { ask } = useDialogs()
  const file = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const editor = useEditor({
    extensions, content: initial, immediatelyRender: false, shouldRerenderOnTransaction: true,
    editorProps: { attributes: { class: 'reading writing', 'aria-label': 'Post body', role: 'textbox', 'aria-multiline': 'true' } },
    onUpdate: ({ editor }) => onChange(JSON.parse(JSON.stringify(editor.getJSON())), editor.getText({ blockSeparator: '\n\n' }))
  })
  if (!editor) return <p>Opening editor…</p>

  async function upload(image?: File) {
    if (!image || !editor) return
    if (image.size > 4194304 || !['image/jpeg','image/png','image/webp'].includes(image.type)) {
      setMessage('Choose a JPEG, PNG or WebP up to 4 MB.')
      return
    }
    const alt = await ask({
      title: 'Add image', image, field: 'Image description', action: 'Upload image',
      message: 'Describe what matters in the image for someone using a screen reader. Use up to 250 characters.',
      validate: text => !text ? 'Enter an image description.' : text.length > 250 ? 'Shorten the description to 250 characters.' : ''
    })
    if (!alt) return
    uploading(true)
    setSending(true)
    setMessage('Uploading to Cloudinary…')
    try {
      const response = await fetch('/admin/upload', { method: 'POST', body: image, signal: AbortSignal.timeout(45000) })
      const result = await response.json()
      if (!response.ok) return setMessage(result.error || 'Upload failed.')
      editor.chain().focus().setImage({ src: result.src, alt }).run()
      setMessage('')
    } catch {
      setMessage('Could not upload the image. Please try again.')
    } finally {
      uploading(false)
      setSending(false)
    }
  }

  async function embed() {
    const input = await ask({
      title: 'Embed a video', message: 'Paste a YouTube video or Shorts link.', field: 'YouTube URL', action: 'Insert video',
      validate: url => /^[\w-]{11}$/.test(videoId(url) || '') ? '' : 'Enter a valid YouTube video link.'
    })
    if (!input) return
    const id = videoId(input)
    if (!id || !/^[\w-]{11}$/.test(id)) return setMessage('Enter a valid YouTube video URL.')
    editor?.chain().focus().insertContent([{ type: 'video', attrs: { id } }, { type: 'paragraph' }]).run()
    setMessage('')
  }

  const chain = () => editor.chain().focus()
  const tools: [string, LucideIcon, () => void, boolean?][] = [
    ['Paragraph', Pilcrow, () => chain().setParagraph().run(), editor.isActive('paragraph')],
    ['Heading 2', Heading2, () => chain().toggleHeading({ level: 2 }).run(), editor.isActive('heading', { level: 2 })],
    ['Heading 3', Heading3, () => chain().toggleHeading({ level: 3 }).run(), editor.isActive('heading', { level: 3 })],
    ['Bold', Bold, () => chain().toggleBold().run(), editor.isActive('bold')],
    ['Italic', Italic, () => chain().toggleItalic().run(), editor.isActive('italic')],
    ['Underline', Underline, () => chain().toggleUnderline().run(), editor.isActive('underline')],
    ['Bullet list', List, () => chain().toggleBulletList().run(), editor.isActive('bulletList')],
    ['Numbered list', ListOrdered, () => chain().toggleOrderedList().run(), editor.isActive('orderedList')],
    ['Quote', Quote, () => chain().toggleBlockquote().run(), editor.isActive('blockquote')],
    ['Inline code', Code, () => chain().toggleCode().run(), editor.isActive('code')],
    ['Code block', CodeXml, () => chain().toggleCodeBlock().run(), editor.isActive('codeBlock')],
    ['Table', Table, () => chain().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()],
    ['Upload image', ImagePlus, () => file.current?.click()],
    ['YouTube video', Youtube, embed],
    ['Undo', Undo2, () => chain().undo().run()],
    ['Redo', Redo2, () => chain().redo().run()]
  ]
  return <div className="richBox">
    <input type="file" hidden ref={file} accept="image/jpeg,image/png,image/webp"
      onChange={event => { void upload(event.target.files?.[0]); event.target.value = '' }}/>
    <div className="tools" role="group" aria-label="Post formatting">
      {tools.map(([label, Icon, action, active]) =>
        <button key={label} type="button" title={label} aria-label={label} aria-pressed={active}
          disabled={sending} onMouseDown={e => e.preventDefault()} onClick={action}><Icon/></button>)}
      {editor.isActive('table') && <div className="tableTools">
        <button type="button" onClick={() => chain().addRowAfter().run()}>+ Row</button>
        <button type="button" onClick={() => chain().addColumnAfter().run()}>+ Column</button>
        <button type="button" onClick={() => chain().deleteRow().run()}>− Row</button>
        <button type="button" onClick={() => chain().deleteColumn().run()}>− Column</button>
        <button type="button" onClick={() => chain().deleteTable().run()}>Delete table</button>
      </div>}
    </div>
    {message && <div role="status">{message}</div>}
    <EditorContent editor={editor}/>
  </div>
}
