import type { Config } from '@netlify/functions'
import { subscribers } from '../lib/db'

const page = (status: number, title: string, body: string) => new Response(`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title>
<style>body{margin:0;min-height:100svh;display:grid;place-content:center;gap:20px;padding:24px;background:#0b0c0e;color:#fff;font:18px/1.5 system-ui,sans-serif}h1{margin:0;font-size:36px;line-height:1.1;letter-spacing:-.03em}p{margin:0;color:#c9ccd1}a{color:#fff}button{min-height:56px;padding:0 24px;border:0;border-radius:10px;background:#fff;color:#0b0c0e;font:600 18px system-ui,sans-serif;cursor:pointer}</style>
</head><body><h1>${title}</h1>${body}</body></html>`, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' } })

const home = '<p><a href="/">Go to Fireflame</a></p>'

export default async (req: Request) => {
  const token = new URL(req.url).searchParams.get('token') ?? ''
  if (!/^[0-9a-f-]{36}$/.test(token)) return page(400, 'This link doesn’t work', `<p>Please use the full link from your email.</p>${home}`)

  // Opening the link only asks. Mail apps open links by themselves, so removal needs a real press.
  if (req.method === 'GET') return page(200, 'Leave the Fireflame list?', '<p>Your email will be deleted and we won’t write again.</p><form method="post"><button>Leave the list</button></form>')

  try {
    const list = await subscribers()
    if (!list) throw new Error('no database')
    await list.deleteOne({ token })
    return page(200, 'You’ve left the list', `<p>Your email has been deleted.</p>${home}`)
  } catch (err) {
    console.error('unsubscribe failed:', (err as Error).name)
    return page(500, 'That didn’t go through', '<p>Nothing was changed. Please try again in a minute.</p>')
  }
}

export const config: Config = { path: '/api/unsubscribe', method: ['GET', 'POST'] }
