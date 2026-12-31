import { db } from '../config/db'
import { downloadAvatar } from './assets'

const uploadedCreators = new Map<string, boolean>()

export async function creatorInDB (id: string | undefined) {
  if (!id) return false
  if (uploadedCreators.has(id)) return true

  const result = await db.execute('SELECT id FROM creators WHERE id = ?', [id])
  return result.rows.length > 0
}

export async function uploadCreator (id: string, name: string, channelUrl: string, assetsDirectory: string) {
  await db.execute('INSERT INTO creators (id, name, channelUrl) VALUES (?, ?, ?)', [id, name, channelUrl])
  uploadedCreators.set(id, true)
  await downloadAvatar(id, channelUrl, assetsDirectory)
}
