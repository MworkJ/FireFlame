import type { MailingList } from './mailing-list'
import { page } from './page'
export { MailingList } from './mailing-list'

export interface Env {
  MAILING_LIST: DurableObjectNamespace<MailingList>
  TRIES: RateLimit
  MONGODB_URI?: string
  MONGODB_DB?: string
}

const EMAIL = /^[\p{L}\p{N}_][^\s@,;"<>]*@[^\s@,;"<>]+\.[^\s@,;"<>.]{2,}$/u
const reply = (status: number, result: string) => Response.json({ result }, { status, headers: { 'Cache-Control': 'no-store' } })
const home = '<p><a href="/">Go to Fireflame</a></p>'

// There is one mailing list, so always the same object.
const listOf = (env: Env) => env.MAILING_LIST.get(env.MAILING_LIST.idFromName('main'), { locationHint: 'apac' })

async function subscribe(req: Request, env: Env) {
  if (req.method !== 'POST') return reply(405, 'post-only')
  if (!env.MONGODB_URI) return reply(503, 'closed') // the database is not connected yet

  let form: FormData
  try { form = await req.formData() } catch { return reply(400, 'invalid') }

  // Hidden box that people never see. If it is filled in, a bot did it: say yes and save nothing.
  if (form.get('website')) return reply(200, 'joined')

  const email = String(form.get('email') ?? '').trim().toLowerCase()
  if (email.length > 254 || !EMAIL.test(email)) return reply(400, 'invalid')

  await listOf(env).join(email)
  // Same answer for new and existing emails, so nobody can use the form to check who is on the list.
  return reply(200, 'joined')
}

async function unsubscribe(req: Request, env: Env, url: URL) {
  const token = url.searchParams.get('token') ?? ''
  if (!/^[0-9a-f-]{36}$/.test(token)) return page(400, 'This link doesn’t work', `<p>Please use the full link from your email.</p>${home}`)

  // Opening the link only asks. Mail apps open links by themselves, so removal needs a real press.
  if (req.method !== 'POST') return page(200, 'Leave the Fireflame list?', '<p>Your email will be deleted and we won’t write again.</p><form method="post"><button>Leave the list</button></form>')

  await listOf(env).leave(token)
  return page(200, 'You’ve left the list', `<p>Your email will be deleted in the next few minutes.</p>${home}`)
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url)
    const isForm = url.pathname === '/api/subscribe'
    if (!isForm && url.pathname !== '/api/unsubscribe') return page(404, 'This page doesn’t exist', home)
    try {
      if (req.method === 'POST') {
        const { success } = await env.TRIES.limit({ key: req.headers.get('CF-Connecting-IP') ?? 'unknown' })
        if (!success) return isForm ? reply(429, 'wait') : page(429, 'Please wait a minute', '<p>Then press the button again.</p>')
      }
      return await (isForm ? subscribe(req, env) : unsubscribe(req, env, url))
    } catch (err) {
      console.error(url.pathname, 'failed:', (err as Error).name) // never log emails or the database address
      return isForm ? reply(500, 'failed') : page(500, 'That didn’t go through', '<p>Nothing was changed. Please try again in a minute.</p>')
    }
  },
} satisfies ExportedHandler<Env>
