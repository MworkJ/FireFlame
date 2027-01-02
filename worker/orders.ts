import { DurableObject } from 'cloudflare:workers'
import { MongoClient } from 'mongodb'
import { shop, states, totalFor } from '../src/shop'
import type { Env } from './index'

const MINUTE = 60_000
const SOON = 3_000
// When to ask Razorpay about an order that still looks unpaid, counted from when it was made.
// This catches people who paid and closed the page too early. After the last one, unpaid orders are deleted.
const CHECKS = [5, 30, 180, 1440, 7200].map((m) => m * MINUTE)

export interface Details { boxes: number; name: string; email: string; phone: string; address: string; city: string; state: string; pin: string }
type Row = { number: string; razorpay: string; details: string; rupees: number; test: number; at: number; payment: string | null; paidAt: number | null; checks: number; next: number | null }

export const isTest = (env: Env) => !!env.RAZORPAY_KEY_ID?.startsWith('rzp_test_')
// Test keys always work. Real keys work only once the shop is open and orders have somewhere to go.
export const canOrder = (env: Env) => !!env.RAZORPAY_KEY_ID && !!env.RAZORPAY_KEY_SECRET && (isTest(env) || (shop.open && !!env.MONGODB_URI))

async function razorpay<T>(env: Env, path: string, body?: unknown): Promise<T> {
  const res = await fetch((env.RAZORPAY_API || 'https://api.razorpay.com/v1') + path, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Basic ${btoa(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`)}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(10_000),
  })
  if (!res.ok) throw Object.assign(new Error(), { name: `Razorpay answered ${res.status}` })
  return res.json()
}

// Every order is written down here before the person pays. Paid ones are then copied to MongoDB.
export class Orders extends DurableObject<Env> {
  private sql = this.ctx.storage.sql

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env)
    this.sql.exec(`CREATE TABLE IF NOT EXISTS orders (number TEXT PRIMARY KEY, razorpay TEXT UNIQUE NOT NULL, details TEXT NOT NULL, rupees INTEGER NOT NULL,
      test INTEGER NOT NULL, at INTEGER NOT NULL, payment TEXT, paidAt INTEGER, checks INTEGER NOT NULL DEFAULT 0, next INTEGER)`)
  }

  async add(number: string, razorpayId: string, details: Details, rupees: number, test: boolean) {
    const at = Date.now()
    this.sql.exec('INSERT INTO orders (number, razorpay, details, rupees, test, at, next) VALUES (?, ?, ?, ?, ?, ?, ?)',
      number, razorpayId, JSON.stringify(details), rupees, test ? 1 : 0, at, at + CHECKS[0])
    await this.plan()
  }

  // Returns the order number, or null if we never made this order. Doing it twice changes nothing.
  async paid(razorpayId: string, payment: string) {
    const row = this.sql.exec<Row>('SELECT * FROM orders WHERE razorpay = ?', razorpayId).toArray()[0]
    if (!row) return null
    if (!row.payment) {
      this.sql.exec('UPDATE orders SET payment = ?, paidAt = ?, next = ? WHERE number = ?', payment, Date.now(), Date.now() + SOON, row.number)
      await this.plan()
    }
    return row.number
  }

  // One alarm at a time: always the earliest thing to do.
  private async plan() {
    const { next } = this.sql.exec<{ next: number | null }>('SELECT min(next) AS next FROM orders').one()
    if (next) await this.ctx.storage.setAlarm(Math.max(next, Date.now() + 1000))
    else await this.ctx.storage.deleteAlarm()
  }

  async alarm() {
    const due = this.sql.exec<Row>('SELECT * FROM orders WHERE next <= ? ORDER BY next LIMIT 20', Date.now() + 1000).toArray()
    // Move everything on first, in case Cloudflare stops this run halfway.
    for (const o of due) this.sql.exec('UPDATE orders SET next = ? WHERE number = ?', Date.now() + 5 * MINUTE, o.number)
    await this.plan()

    for (const o of due.filter((o) => !o.payment)) {
      try {
        const { items } = await razorpay<{ items: { id: string; status: string }[] }>(this.env, `/orders/${o.razorpay}/payments`)
        const payment = items.find((p) => p.status === 'captured')
        if (payment) await this.paid(o.razorpay, payment.id)
        else if (o.checks + 1 >= CHECKS.length) this.sql.exec('DELETE FROM orders WHERE number = ? AND payment IS NULL', o.number)
        else this.sql.exec('UPDATE orders SET checks = checks + 1, next = ? WHERE number = ? AND payment IS NULL', o.at + CHECKS[o.checks + 1], o.number)
      } catch (err) {
        console.error(`Order ${o.number} not checked (${(err as Error).name}), next try in 5 minutes`)
      }
    }
    await this.copy(due.filter((o) => o.payment))
    await this.plan()
  }

  private async copy(paid: Row[]) {
    if (!paid.length) return
    if (!this.env.MONGODB_URI) return console.error(`${paid.length} paid orders waiting: MONGODB_URI is not set`)
    const client = new MongoClient(this.env.MONGODB_URI, { maxPoolSize: 1, serverSelectionTimeoutMS: 8000 })
    try {
      await client.connect()
      await client.db(this.env.MONGODB_DB || 'fireflame').collection<{ _id: string }>('orders').bulkWrite(paid.map((o) => ({
        updateOne: {
          filter: { _id: o.number },
          update: { $setOnInsert: { ...JSON.parse(o.details), product: shop.product, rupees: o.rupees, test: !!o.test, status: 'paid', orderedAt: new Date(o.at), paidAt: new Date(o.paidAt!), razorpayOrder: o.razorpay, razorpayPayment: o.payment } },
          upsert: true,
        },
      })), { ordered: false })
      // Once it is in MongoDB, keep only the number here, not the person's details.
      for (const o of paid) this.sql.exec("UPDATE orders SET details = '{}', next = NULL WHERE number = ?", o.number)
      console.log(`MongoDB updated: ${paid.length} paid orders`)
    } catch (err) {
      console.error(`MongoDB not reached (${(err as Error).name}). ${paid.length} paid orders waiting, next try in 5 minutes`)
    } finally {
      await client.close().catch(() => {})
    }
  }
}

const EMAIL = /^[^\s@,;"<>]+@[^\s@,;"<>]+\.[^\s@,;"<>.]{2,}$/

// Returns the clean details, or the name of the first box that needs fixing.
export function read(form: FormData): Details | string {
  const text = (k: string) => String(form.get(k) ?? '').replace(/\s+/g, ' ').trim()
  const d: Details = {
    boxes: Number(text('boxes')), name: text('name'), email: text('email').toLowerCase(),
    phone: text('phone').replace(/[\s()-]/g, '').replace(/^(\+91|0)(?=\d{10}$)/, ''),
    address: text('address'), city: text('city'), state: text('state'), pin: text('pin').replace(/\s/g, ''),
  }
  if (!Number.isInteger(d.boxes) || d.boxes < 1 || d.boxes > shop.most) return 'boxes'
  if (d.name.length < 2 || d.name.length > 100) return 'name'
  if (d.email.length > 254 || !EMAIL.test(d.email)) return 'email'
  if (!/^[6-9]\d{9}$/.test(d.phone)) return 'phone'
  if (d.address.length < 8 || d.address.length > 300) return 'address'
  if (d.city.length < 2 || d.city.length > 80) return 'city'
  if (!/^[1-9]\d{5}$/.test(d.pin)) return 'pin'
  if (!states.includes(d.state)) return 'state'
  return d
}

const ordersOf = (env: Env) => env.ORDERS.get(env.ORDERS.idFromName('main'), { locationHint: 'apac' })

// No 0, O, 1, I or L, so a number read out over the phone is hard to get wrong.
const LETTERS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'
const newNumber = () => 'FF-' + Array.from(crypto.getRandomValues(new Uint32Array(7)), (n) => LETTERS[n % LETTERS.length]).join('')

export async function startOrder(env: Env, details: Details) {
  const number = newNumber()
  const rupees = totalFor(details.boxes)
  const made = await razorpay<{ id: string }>(env, '/orders', {
    amount: rupees * 100, currency: 'INR', receipt: number, notes: { order: number },
    payment: { capture: 'automatic', capture_options: { automatic_expiry_period: 7200, manual_expiry_period: 7200, refund_speed: 'normal' } },
  })
  await ordersOf(env).add(number, made.id, details, rupees, isTest(env))
  return { number, order: made.id, key: env.RAZORPAY_KEY_ID }
}

// Razorpay signs each payment with our secret, so a made-up one can't pass.
export async function finishOrder(env: Env, order: string, payment: string, signature: string) {
  if (!/^order_\w+$/.test(order) || !/^pay_\w+$/.test(payment) || !/^[0-9a-f]{64}$/.test(signature)) return null
  const bytes = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', bytes.encode(env.RAZORPAY_KEY_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify'])
  const sent = Uint8Array.from(signature.match(/../g)!, (h) => parseInt(h, 16))
  if (!(await crypto.subtle.verify('HMAC', key, sent, bytes.encode(`${order}|${payment}`)))) return null
  return ordersOf(env).paid(order, payment)
}
