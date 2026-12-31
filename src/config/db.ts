import { createClient, type Client } from '@libsql/client'
import { TURSO_AUTH_TOKEN, TURSO_DATABASE_URL } from '../constants/env'

export let db: Client
export let connectedToDB = false

export async function connectToDB () {
  if (!TURSO_DATABASE_URL) {
    throw new Error('No se pudo conectar a la base de datos', { cause: 'URL DB es \'undefined\'' })
  }

  db = createClient({
    url: TURSO_DATABASE_URL,
    authToken: TURSO_AUTH_TOKEN
  })

  await checkIfConnectedToDB(db)
}

async function checkIfConnectedToDB (db: Client) {
  try {
    await db.execute('PRAGMA foreign_keys = ON;')
    connectedToDB = true
  } catch (error) {
    connectedToDB = false
    if (error instanceof Error && error.cause === 'SCHEMA_NOT_FOUND') throw error
    
    throw new Error('No se pudo conectar a la base de datos', { cause: error })
  }
}

export async function videoInDB (id: string) {
  const result = await db.execute('SELECT id FROM videos WHERE id = ?', [id])
  return result.rows.length > 0
}

export async function getVideosInDB () {
  const result = await db.execute('SELECT id FROM videos;')
  return result.rows.map((row) => String(row.id))
}
