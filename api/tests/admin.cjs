const { test } = require('node:test')
const assert = require('node:assert/strict')
const { once } = require('node:events')
const { randomBytes } = require('node:crypto')
const { MongoMemoryServer } = require('mongodb-memory-server-core')
const mongoose = require('mongoose')
const { app } = require('../dist/app')
const { Lesson } = require('../dist/models/lesson')
const { AdminToken } = require('../dist/models/admin')

test('owner verification, publication lifecycle and session revocation', async t => {
  const db = await MongoMemoryServer.create()
  t.after(async () => {
    await mongoose.disconnect()
    await db.stop()
  })
  await mongoose.connect(db.getUri())
  await Promise.all([Lesson.init(), AdminToken.init()])
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => server.close())
  const base = 'http://127.0.0.1:' + server.address().port + '/api/v1/'
  const key = randomBytes(32).toString('hex')
  process.env.ADMIN_ACCESS_KEY = key
  process.env.ADMIN_EMAIL = 'owner@example.test'
  process.env.RESEND_API_KEY = 'test'
  process.env.CLOUDINARY_CLOUD_NAME = 'sample'
  process.env.CLOUDINARY_API_KEY = 'test'
  process.env.CLOUDINARY_API_SECRET = 'mock'
  const request = global.fetch
  let code
  global.fetch = async (url, init) => {
    if (new URL(url).hostname === 'api.cloudinary.com') {
      assert.equal(init.body.get('signature').length, 64)
      return Response.json({ public_id: init.body.get('public_id'), format: 'png', version: 1 })
    }
    assert.equal(new URL(url).hostname, 'api.resend.com')
    code = JSON.parse(init.body).text.match(/[0-9]{8}/)[0]
    return Response.json({ id: 'mock' })
  }
  t.after(() => { global.fetch = request })
  let token = ''
  async function call(path, status, body, method = body ? 'POST' : 'GET') {
    const response = await request(base + path, {
      method, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: body && JSON.stringify(body)
    })
    const result = await response.json()
    assert.equal(response.status, status, path + ' ' + (result.error || 'unexpected result'))
    return result
  }

  await call('admin/posts', 401)
  await call('admin/showcase/youtube', 401)
  await call('admin/posts', 401, {})
  await call('admin/login', 401, { key: 'wrong' })
  const { challenge } = await call('admin/login', 200, { key })
  await call('admin/verify', 401, { challenge, code: code === '11111111' ? '00000000' : '11111111' })
  token = (await call('admin/verify', 200, { challenge, code })).token
  await call('admin/verify', 401, { challenge, code })
  const sendImage = body => request(base + 'admin/images', {
    method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'image/png' }, body
  })
  assert.equal((await sendImage('bad header')).status, 400)
  const uploaded = await (await sendImage(Buffer.from('89504e470d0a1a0a','hex'))).json()
  assert.match(uploaded.src, /^https:\/\/res\.cloudinary\.com\/sample\//)
  const post = { title: 'Article 32', slug: 'rights', summary: 'Notes', topic: 'Polity', body: ['First note'], published: false }
  const create = { action: 'save', post }
  await call('admin/posts', 400, { action: 'save', post: { ...post, topic: 'invalid' } })
  const { id } = await call('admin/posts', 201, create)
  await call('admin/posts', 409, create)
  const path = 'admin/posts/' + id
  await call('lessons/rights', 404)
  post.document = { type: 'doc', content: [
    { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Heading' }] },
    { type: 'image', attrs: { src: uploaded.src, alt: 'Mountain' } },
    { type: 'video', attrs: { id: 'abcdefghijk' } }
  ] }
  for (const invalid of [{type:'script'}, {type:'image',attrs:{src:'javascript:bad'}}, {type:'video',attrs:{id:'https://example.com'}}]) {
    await call(path, 400, { ...create, version: 0, post: { ...post, document: { type:'doc',content:[invalid] } } }, 'PATCH')
  }
  post.published = true
  await call(path, 200, { ...create, version: 0 }, 'PATCH')
  await call(path, 409, { ...create, version: 0 }, 'PATCH')
  assert.equal((await call('lessons/rights', 200)).data.document.content[1].attrs.alt, 'Mountain')
  assert.equal((await call('lessons/rights', 200)).data.history, undefined)
  assert.equal((await call(path, 200)).history.length, 1)
  assert.equal((await call('admin/posts?status=published&q=rights', 200)).total, 1)
  await call(path, 200, { action: 'trash', version: 1 }, 'PATCH')
  await call('lessons/rights', 404)
  await call(path, 200, { action: 'restore', version: 2 }, 'PATCH')
  assert.equal((await call(path, 200)).published, false)
  await call(path, 200, { action: 'trash', version: 3 }, 'PATCH')
  await call(path, 200, { action: 'purge', version: 4 }, 'PATCH')
  await call(path, 404)
  const savedDraft = await call('admin/posts', 201, { action: 'save', post: { ...post, published: false } })
  assert.equal((await call('lesson-index', 200)).data.length, 0)
  await call('admin/posts/' + savedDraft.id, 200, { action: 'publish', version: 0 }, 'PATCH')
  const index = (await call('lesson-index', 200)).data
  assert.equal(index.length, 1)
  assert.equal(index[0].body, undefined)
  assert.equal(index[0].document, undefined)
  for (const [kind, url] of [
    ['youtube', 'https://youtu.be/abcdefghijk?t=10'],
    ['instagram', 'https://www.instagram.com/reel/Abc123456/'],
    ['projects', 'https://example.org']
  ]) {
    const endpoint = 'admin/showcase/' + kind
    const item = { title: 'Sample', published: false, url }
    await call(endpoint, 400, { action: 'save', item: { ...item, url: 'javascript:void(0)' } })
    const entry = await call(endpoint, 201, { action: 'save', item })
    assert.equal((await call('showcase/' + kind, 200)).items.length, 0)
    const edit = endpoint + '/' + entry.id
    await call(edit, 200, { action: 'save', version: 0, item: { ...item, published: true } }, 'PATCH')
    assert.equal((await call('showcase/' + kind, 200)).items.length, 1)
    await call(edit, 409, { action: 'remove', version: 0 }, 'PATCH')
    await call(edit, 200, { action: 'remove', version: 1 }, 'PATCH')
    assert.equal((await call('showcase/' + kind, 200)).items.length, 0)
  }
  const second = await call('admin/login', 200, { key })
  const other = (await call('admin/verify', 200, { challenge: second.challenge, code })).token
  await call('admin/logout', 200, { all: true })
  await call('admin/session', 401)
  token = other
  await call('admin/session', 401)

  const third = await call('admin/login', 200, { key })
  token = (await call('admin/verify', 200, { challenge: third.challenge, code })).token
  await AdminToken.updateMany({}, { $set: { lastSeen: new Date(Date.now() - 31 * 60000) } })
  await call('admin/session', 401)
})
