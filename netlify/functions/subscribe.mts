import type { Config } from '@netlify/functions'
import { randomUUID } from 'node:crypto'
import { subscribers } from '../lib/db'

const EMAIL = /^[\p{L}\p{N}_][^\s@,;"<>]*@[^\s@,;"<>]+\.[^\s@,;"<>.]{2,}$/u
const reply = (status: number, result: string) => Response.json({ result }, { status, headers: { 'Cache-Control': 'no-store' } })

export default async (req: Request) => {
  if (req.method !== 'POST') return reply(405, 'post-only')
  let form: FormData
  try { form = await req.formData() } catch { return reply(400, 'invalid') }

  // Hidden box that people never see. If it is filled in, a bot did it: say yes and save nothing.
  if (form.get('website')) return reply(200, 'joined')

  const email = String(form.get('email') ?? '').trim().toLowerCase()
  if (email.length > 254 || !EMAIL.test(email)) return reply(400, 'invalid')

  try {
    const list = await subscribers()
    if (!list) return reply(503, 'closed') // MONGODB_URI is not set yet
    await list.updateOne(
      { email },
      { $setOnInsert: { email, interest: 'lapet', joinedAt: new Date(), token: randomUUID() } },
      { upsert: true },
    )
  } catch (err) {
    // 11000: the same email arrived twice at once, so it is already saved
    if ((err as { code?: number }).code !== 11000) {
      console.error('subscribe failed:', (err as Error).name) // never log the email or the database address
      return reply(500, 'failed')
    }
  }
  // Same answer for new and existing emails, so nobody can use the form to check who is on the list.
  return reply(200, 'joined')
}

export const config: Config = {
  path: '/api/subscribe',
  rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ['ip', 'domain'] },
}
