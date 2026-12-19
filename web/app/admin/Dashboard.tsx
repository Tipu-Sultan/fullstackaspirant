'use client'

import { useDialogs } from './Dialogs'
import { createPostCache } from './queries'
import Collections, { StudioTabs } from './Collections'
import type { Kind } from '../../lib/showcase'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Send, Plus, LogOut, Search, Pencil, Trash2, RotateCcw, ExternalLink } from 'lucide-react'
import Loader from '../../components/Loader'
import { signOut, studioRequest } from './actions'
import type { Overview, Post, Row } from './types'
import Editor from './Editor'

export default function Dashboard() {
  const [tab, setTab] = useState<Kind | 'posts'>('posts')
  const { approve } = useDialogs()
  const [cache] = useState(createPostCache)
  function refreshPosts() {
    cache.clear()
    setRefresh(n => n + 1)
  }
  const [overview, setOverview] = useState<Overview>()
  const [editing, setEditing] = useState<Post | 'new'>()
  const [status, setStatus] = useState('all')
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const [refresh, setRefresh] = useState(0)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let current = true
    setOverview(undefined)
    setError('')
    const query = new URLSearchParams({ q, status, page: String(page) })
    cache.read('posts?' + query).then(response => {
      if (!current) return
      if (response.expired) window.location.replace('/admin/login')
      else if (response.error) setError(response.error)
      else if (page > 1 && !response.result.items.length) setPage(page - 1)
      else setOverview(response.result)
    }).catch(() => { if (current) setError('Could not load posts.') })
    return () => { current = false }
  }, [page, q, status, refresh, cache])

  async function handle(row: Row, action: 'edit' | 'publish' | 'trash' | 'restore' | 'purge') {
    if (action === 'publish' && !await approve('Make “' + row.title + '” visible in the public library?', 'Publish post')) return
    if (action === 'trash' && !await approve('Move this post to trash? It will no longer be public.', 'Move to trash')) return
    if (action === 'purge' && !await approve('Permanently delete this post and its revisions? This cannot be undone.', 'Delete forever')) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const path = 'posts/' + row._id
      const response = await (action === 'edit' ? cache.read(path) : studioRequest(path, { action, version: row.__v }))
      if (response.expired) window.location.replace('/admin/login')
      else if (response.error) setError(response.error)
      else if (action === 'edit') {
        setEditing(response.result)
        window.scrollTo(0, 0)
      } else {
        setNotice(action === 'publish' ? 'Post published.' : action === 'restore' ? 'Restored as draft.' : action === 'trash' ? 'Moved to trash.' : 'Post deleted.')
        refreshPosts()
      }
    } catch {
      setError('Could not confirm the change. Refresh to check.')
    } finally {
      setBusy(false)
    }
  }

  async function leave(all: boolean) {
    if (all && !await approve('Revoke all admin sessions and pending codes?', 'Sign out everywhere')) return
    const revoked = await signOut(all)
    cache.clear()
    if (!revoked) {
      window.location.replace('/admin/login?revocation=unknown')
      return
    }
    window.location.replace('/admin/login')
  }

  if (editing) return <Editor original={editing === 'new' ? undefined : editing} close={message => {
    setEditing(undefined)
    setNotice(message || '')
    if (message) {
      setPage(1)
      setStatus('all')
      setQ('')
      refreshPosts()
    }
    window.scrollTo(0, 0)
  }}/>

  return <>
    {tab !== 'posts' ? <Collections key={tab} kind={tab} change={setTab} cache={cache}/> : <section>
    <div className="row">
      <div><small>Owner workspace</small><h1>Publishing studio</h1></div>
      <button onClick={() => setEditing('new')}><Plus/> New post</button>
    </div>
    <StudioTabs active="posts" change={setTab}/>
    <div className="stats">
      {['all','published','draft','trash'].map((filter, i) =>
        <button className="quiet" key={filter} aria-pressed={status === filter} onClick={() => {
          setStatus(filter)
          setPage(1)
        }}>{['All posts','Published','Drafts','Trash'][i]}
          <strong>{overview ? [overview.live + overview.drafts,overview.live,overview.drafts,overview.trash][i] : '…'}</strong>
        </button>)}
    </div>
    <form noValidate className="postSearch" onSubmit={e => {
      e.preventDefault()
      setQ(String(new FormData(e.currentTarget).get('search')).trim())
      setPage(1)
    }}>
      <input key={q} name="search" type="search" aria-label="Search posts" placeholder="Title, subject or slug" defaultValue={q} maxLength={100}/>
      <button><Search/> Search</button>
    </form>
    {notice && <p role="status">{notice}</p>}
    {error && <p role="alert">{error} <button className="quiet" onClick={() => refreshPosts()}>Refresh</button></p>}
    {!overview && !error && <Loader label="Opening your posts…"/>}
    {overview && <>
      {!overview.items.length && <p>No posts in this view.</p>}
      {overview.items.map(row => <div className="row postRow" key={row._id}>
        <div>
          <small>{row.topic} · {row.deletedAt ? 'Trash' : row.published ? 'Published' : 'Draft'}</small>
          <h3>{row.title}</h3>
          {row.updatedAt && <time dateTime={row.updatedAt}>{new Date(row.updatedAt).toLocaleString()}</time>}
        </div>
        <div className="row">
          {row.published && <Link href={'/lessons/' + row.slug} target="_blank">View <ExternalLink/></Link>}
          {row.deletedAt ? <>
            <button disabled={busy} onClick={() => handle(row,'restore')}><RotateCcw/> Restore</button>
            <button className="danger" disabled={busy} onClick={() => handle(row,'purge')}>Delete forever</button>
          </> : <>
            {!row.published && <button className="publishNow" disabled={busy} onClick={() => handle(row,'publish')}><Send/> Publish</button>}
            <button className="quiet" disabled={busy} onClick={() => handle(row,'edit')}><Pencil/> Edit</button>
            <button className="danger" disabled={busy} onClick={() => handle(row,'trash')}><Trash2/> Trash</button>
          </>}
        </div>
      </div>)}
      {overview.total > overview.limit && <div className="row">
        <button disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
        Page {page} of {Math.ceil(overview.total / overview.limit)}
        <button disabled={page * overview.limit >= overview.total} onClick={() => setPage(page + 1)}>Next</button>
      </div>}
    </>}
    </section>}
    <div className="row sessionActions">
      <button className="quiet" onClick={() => leave(false)}><LogOut/> Sign out</button>
      <button className="quiet" onClick={() => leave(true)}>Sign out everywhere</button>
    </div>
  </>
}
