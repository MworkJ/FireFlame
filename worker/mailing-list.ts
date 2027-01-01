import { DurableObject } from 'cloudflare:workers'
import { MongoClient } from 'mongodb'
import type { Env } from './index'

const SOON = 3_000 // copy to MongoDB a few seconds later, so people who join together share one login
const RETRY = 5 * 60_000

// Everyone who joins or leaves is written down here first, which is quick and lasts.
// The alarm then copies it to MongoDB. If MongoDB can't be reached, the notes stay and it tries again.
export class MailingList extends DurableObject<Env> {
  private sql = this.ctx.storage.sql

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env)
    this.sql.exec('CREATE TABLE IF NOT EXISTS joining (email TEXT PRIMARY KEY, token TEXT NOT NULL, at INTEGER NOT NULL)')
    this.sql.exec('CREATE TABLE IF NOT EXISTS leaving (token TEXT PRIMARY KEY)')
  }

  async join(email: string) {
    this.sql.exec('INSERT OR IGNORE INTO joining VALUES (?, ?, ?)', email, crypto.randomUUID(), Date.now())
    await this.ctx.storage.setAlarm(Date.now() + SOON)
  }

  async leave(token: string) {
    this.sql.exec('INSERT OR IGNORE INTO leaving VALUES (?)', token)
    await this.ctx.storage.setAlarm(Date.now() + SOON)
  }

  async alarm() {
    const joining = this.sql.exec<{ email: string; token: string; at: number }>('SELECT * FROM joining LIMIT 200').toArray()
    const leaving = this.sql.exec<{ token: string }>('SELECT * FROM leaving LIMIT 200').toArray()
    if (!joining.length && !leaving.length) return

    // Book the next try before starting, in case Cloudflare stops this one halfway.
    await this.ctx.storage.setAlarm(Date.now() + RETRY)
    if (!this.env.MONGODB_URI) return

    const client = new MongoClient(this.env.MONGODB_URI, { maxPoolSize: 1, serverSelectionTimeoutMS: 8000 })
    try {
      await client.connect()
      const list = client.db(this.env.MONGODB_DB || 'fireflame').collection('subscribers')
      if (!(await this.ctx.storage.get('indexed'))) {
        await list.createIndex({ email: 1 }, { unique: true })
        await list.createIndex({ token: 1 }, { unique: true })
        await this.ctx.storage.put('indexed', true)
      }
      // Leaving goes first, so someone who leaves and joins again ends up on the list.
      if (leaving.length) await list.deleteMany({ token: { $in: leaving.map((l) => l.token) } })
      // Someone already on the list keeps their first entry. Doing this twice changes nothing.
      if (joining.length) await list.bulkWrite(joining.map(({ email, token, at }) => ({
        updateOne: { filter: { email }, update: { $setOnInsert: { email, interest: 'lapet', joinedAt: new Date(at), token } }, upsert: true },
      })), { ordered: false })

      for (const { email, token } of joining) this.sql.exec('DELETE FROM joining WHERE email = ? AND token = ?', email, token)
      for (const { token } of leaving) this.sql.exec('DELETE FROM leaving WHERE token = ?', token)
      console.log(`MongoDB updated: ${joining.length} joined, ${leaving.length} left`)

      const left = this.sql.exec<{ n: number }>('SELECT (SELECT count(*) FROM joining) + (SELECT count(*) FROM leaving) AS n').one().n
      if (left) await this.ctx.storage.setAlarm(Date.now() + SOON)
      else await this.ctx.storage.deleteAlarm()
    } catch (err) {
      console.error(`MongoDB not reached (${(err as Error).name}). ${joining.length + leaving.length} waiting, next try in 5 minutes`)
    } finally {
      await client.close().catch(() => {})
    }
  }
}
