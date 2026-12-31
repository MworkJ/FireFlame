import { MongoClient, type Collection } from 'mongodb'

export interface Subscriber {
  email: string
  interest: string // the game they signed up for, for example 'lapet'
  joinedAt: Date
  token: string // goes in their personal unsubscribe link
}

let ready: Promise<Collection<Subscriber>> | undefined

async function connect(uri: string) {
  const client = await new MongoClient(uri, { maxPoolSize: 5, serverSelectionTimeoutMS: 6000 }).connect()
  const list = client.db(process.env.MONGODB_DB || 'fireflame').collection<Subscriber>('subscribers')
  await list.createIndex({ email: 1 }, { unique: true }) // one entry per email, even if two arrive at once
  await list.createIndex({ token: 1 }, { unique: true })
  return list
}

// The connection is kept and shared between requests. A failed one is dropped, so the next request tries again.
export function subscribers() {
  const uri = process.env.MONGODB_URI
  if (!uri) return null
  ready ??= connect(uri).catch((err) => { ready = undefined; throw err })
  return ready
}
