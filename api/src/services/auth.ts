import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto'
import { Resend } from 'resend'
import { AdminToken } from '../models/admin'

const minute = 60000
const randomToken = () => randomBytes(32).toString('hex')
const hash = (text: string) => createHash('sha256').update(text).digest()

export function configured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.ADMIN_EMAIL &&
    /^[a-f0-9]{64}$/.test(process.env.ADMIN_ACCESS_KEY || ''))
}

function digest(token: string) {
  return createHmac('sha256', process.env.ADMIN_ACCESS_KEY!)
    .update(process.env.ADMIN_EMAIL + ':' + token).digest('hex')
}

export async function beginLogin(key: unknown) {
  if (typeof key !== 'string' || !timingSafeEqual(hash(key), hash(process.env.ADMIN_ACCESS_KEY!))) return null
  const challenge = randomToken()
  const code = randomInt(0, 100000000).toString().padStart(8, '0')
  const record = await AdminToken.create({
    digest: digest(challenge), kind: 'challenge', proof: digest(challenge + ':' + code),
    expiresAt: new Date(Date.now() + 5 * minute)
  })
  try {
    const result = await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: process.env.RESEND_FROM || 'FullStack Aspirant <onboarding@resend.dev>',
      to: process.env.ADMIN_EMAIL!,
      subject: 'FullStack Aspirant sign-in code',
      text: 'Your admin sign-in code is ' + code + '. It expires in five minutes. Never share this code. If you did not request it, rotate your admin access key.'
    })
    if (!result.data?.id || result.error) throw new Error('Email unavailable')
    return challenge
  } catch (error) {
    await record.deleteOne()
    throw error
  }
}

export async function verifyLogin(challenge: unknown, code: unknown) {
  if (typeof challenge !== 'string' || typeof code !== 'string' || !/^[0-9]{8}$/.test(code)) return null
  const record = await AdminToken.findOneAndUpdate({
    digest: digest(challenge), kind: 'challenge', expiresAt: { $gt: new Date() }, attempts: { $lt: 5 }
  }, { $inc: { attempts: 1 } })
  if (!record?.proof || !timingSafeEqual(hash(record.proof), hash(digest(challenge + ':' + code)))) return null
  const consumed = await AdminToken.findOneAndDelete({ _id: record._id, expiresAt: { $gt: new Date() } })
  if (!consumed) return null
  const token = randomToken()
  await AdminToken.create({ digest: digest(token), kind: 'session', expiresAt: new Date(Date.now() + 480 * minute) })
  return token
}

export async function session(token: string) {
  if (!/^[a-f0-9]{64}$/.test(token)) return null
  return AdminToken.findOneAndUpdate({
    digest: digest(token), kind: 'session', expiresAt: { $gt: new Date() },
    lastSeen: { $gt: new Date(Date.now() - 30 * minute) }
  }, { $set: { lastSeen: new Date() } }).select('_id')
}

export async function signOut(id: string, all: boolean) {
  await AdminToken.deleteMany(all ? {} : { _id: id })
}
