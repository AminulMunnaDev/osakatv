import fs from 'node:fs'
import path from 'node:path'
import { Pool } from 'pg'

const envPath = path.join(process.cwd(), '.env.local')
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/)
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const idx = trimmed.indexOf('=')
    if (idx === -1) continue
    const key = trimmed.slice(0, idx).trim()
    const val = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, '')
    if (!process.env[key]) process.env[key] = val
  }
}

const connectionString = process.env.DATABASE_URL
if (!connectionString) {
  console.error('Error: DATABASE_URL is not set. Add it to .env.local or your environment.')
  process.exit(1)
}

const useSsl =
  process.env.DATABASE_SSL === 'true' ||
  connectionString.includes('sslmode=require')

const pool = new Pool({
  connectionString,
  ssl: useSsl ? { rejectUnauthorized: false } : undefined,
})

const schemaPath = path.join(process.cwd(), 'db', 'schema.sql')
const sql = fs.readFileSync(schemaPath, 'utf8')

try {
  await pool.query(sql)
  console.log('PostgreSQL schema initialized successfully.')
} catch (err) {
  console.error('Failed to initialize PostgreSQL schema:', err)
  process.exitCode = 1
} finally {
  await pool.end()
}
