'use client'

import { useState, useEffect, type FormEvent } from 'react'
import { BookOpen, Youtube, Instagram, PanelsTopLeft, Plus, Pencil, Trash2, Send, EyeOff } from 'lucide-react'
import { sections, embedLink, type Entry, type Kind } from '../../lib/showcase'
import { useDialogs } from './Dialogs'
import { studioRequest } from './actions'
import type { createPostCache } from './queries'
import Loader from '../../components/Loader'

type Tab = Kind | 'posts'
const tabs = [
  { key: 'posts', label: 'Posts', Icon: BookOpen },
  { key: 'projects', label: 'Projects', Icon: PanelsTopLeft },
  { key: 'youtube', label: 'YouTube', Icon: Youtube },
  { key: 'instagram', label: 'Instagram', Icon: Instagram }
] as const

export function StudioTabs({ active, change }: { active: Tab, change: (next: Tab) => void }) {
  return <nav className="studioTabs" aria-label="Content type">
    {tabs.map(({ key, label, Icon }) =>
      <button type="button" key={key} aria-pressed={key === active} onClick={() => change(key)}>
        <Icon/>{label}
      </button>)}
  </nav>
}

const blank: Entry = { _id: '', __v: 0, title: '', url: '', description: '', stack: '', published: false }

export default function Collections({ kind, cache, change }: {
  kind: Kind
  cache: ReturnType<typeof createPostCache>
  change: (next: Tab) => void
}) {
  const [items, setItems] = useState<Entry[]>()
  const [entry, setEntry] = useState<Entry>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [refresh, setRefresh] = useState(0)
  const { approve } = useDialogs()
  const path = 'showcase/' + kind
  const { label, item } = sections[kind]
  const project = kind === 'projects'

  useEffect(() => {
    let current = true
    cache.read(path).then(response => {
      if (!current) return
      if (response.expired) window.location.replace('/admin/login')
      else if (response.error) setError(response.error)
      else setItems(response.result.items)
    }).catch(() => { if (current) setError('Unable to load entries.') })
    return () => { current = false }
  }, [cache, path, refresh])

  function edit(next?: Entry) {
    setEntry(next)
    setError('')
    setNotice('')
  }

  async function write(value: Entry, action = 'save') {
    if (busy) return
    if (action === 'remove' && !await approve('Remove “' + value.title + '” from this website?', 'Remove entry')) return
    setBusy(true)
    setError('')
    try {
      const response = await studioRequest(path + (value._id ? '/' + value._id : ''), {
        action, version: value.__v, item: value
      })
      if (response.expired) window.location.replace('/admin/login')
      else if (response.error) setError(response.error)
      else {
        edit()
        setNotice(action === 'remove' ? 'Entry removed.' : value.published ? 'Published on the website.' : 'Draft saved.')
        cache.clear()
        setItems(undefined)
        setRefresh(n => n + 1)
      }
    } catch {
      setError('Unable to confirm this change. Refresh before retrying.')
    } finally {
      setBusy(false)
    }
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!entry) return
    if (!entry.title.trim()) return setError('Enter a title.')
    if ((!project || entry.url.trim()) && !embedLink(kind, entry.url.trim()))
      return setError(project ? 'Use an HTTPS link or leave this field empty.' : 'Enter a valid ' + label + ' link.')
    const submitter = (event.nativeEvent as SubmitEvent).submitter
    if (submitter instanceof HTMLButtonElement) void write({ ...entry, published: submitter.value === 'publish' })
  }

  if (entry) return <form className="editor" noValidate onSubmit={save}>
    <small>{label}</small><h1>{entry._id ? 'Edit ' : 'Add '}{item}</h1>
    <fieldset disabled={busy} onInput={() => setError('')}>
      <label>Title<input value={entry.title} maxLength={180} onChange={e => setEntry({ ...entry, title: e.target.value })}/>
        {error === 'Enter a title.' && <span className="fieldError">{error}</span>}</label>
      <label>{project ? 'Live demo URL (optional)' : label + ' link'}
        <input value={entry.url} inputMode="url" maxLength={512} placeholder={project ? 'https://…' : kind === 'youtube' ? 'https://youtu.be/…' : 'https://www.instagram.com/reel/…'}
          onChange={e => setEntry({ ...entry, url: e.target.value })}/>
        {error && error !== 'Enter a title.' && <span role="alert" className="fieldError">{error}</span>}</label>
      {project && <label>Technologies (comma separated)<input value={entry.stack} maxLength={200}
        onChange={e => setEntry({ ...entry, stack: e.target.value })}/></label>}
      <label>Description<textarea value={entry.description} rows={4} maxLength={600}
        onChange={e => setEntry({ ...entry, description: e.target.value })}/></label>
      <div className="row">
        <button className="quiet" type="button" onClick={async () => {
          if (await approve('Return without saving this entry?', 'Discard changes')) edit()
        }}>Cancel</button>
        <button className="quiet" value="draft">{entry.published ? 'Unpublish' : 'Save draft'}</button>
        <button value="publish"><Send/>{entry.published ? 'Update' : 'Publish'}</button>
      </div>
    </fieldset>
  </form>

  return <section>
    <div className="row">
      <div><small>Owner workspace</small><h1>{label}</h1></div>
      <button disabled={busy} onClick={() => edit(blank)}><Plus/> Add {item}</button>
    </div>
    <StudioTabs active={kind} change={change}/>
    <p>Published entries appear on <a href={'/' + kind} target="_blank" rel="noopener">/{kind} ↗</a>.
      {!project && ' Use links to existing public content. Publishing here only updates this website.'}</p>
    {notice && <p role="status">{notice}</p>}
    {error && <p role="alert">{error}</p>}
    {!items && !error && <Loader/>}
    {items?.length === 0 && <p>No entries yet. Add your first {item} above.</p>}
    {items?.map(row => <div className="row postRow" key={row._id}>
      <div><small>{row.published ? 'Published' : 'Draft'}</small><h3>{row.title}</h3></div>
      <div className="row">
        <button className={row.published ? 'quiet' : 'publishNow'} disabled={busy} onClick={() => write({ ...row, published: !row.published })}>
          {row.published ? <><EyeOff/> Unpublish</> : <><Send/> Publish</>}
        </button>
        <button className="quiet" disabled={busy} onClick={() => edit(row)}><Pencil/> Edit</button>
        <button className="danger" disabled={busy} onClick={() => write(row, 'remove')}><Trash2/> Remove</button>
      </div>
    </div>)}
  </section>
}
