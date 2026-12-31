// Saves everyone on the list to subscribers.csv, each with their own unsubscribe link.
// Run: npm run export-emails
import { writeFile } from 'node:fs/promises'
import { MongoClient } from 'mongodb'

if (!process.env.MONGODB_URI) throw new Error('Put MONGODB_URI in the .env file first')
const client = await new MongoClient(process.env.MONGODB_URI).connect()
try {
  const people = await client.db(process.env.MONGODB_DB || 'fireflame').collection('subscribers').find().sort({ joinedAt: 1 }).toArray()
  const rows = people.map((p) => [p.email, p.interest, p.joinedAt.toISOString(), `https://fireflame.games/api/unsubscribe?token=${p.token}`])
  const csv = [['email', 'interest', 'joined', 'unsubscribe'], ...rows].map((r) => r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(',')).join('\r\n')
  await writeFile('subscribers.csv', '\ufeff' + csv)
  console.log(`${people.length} saved to subscribers.csv`)
} finally {
  await client.close()
}
