import { db } from '../config/db'
import type { YtDlpVideo } from '../types/ytDlp'

export async function getVideoData (id: string): Promise<YtDlpVideo | undefined> {
  const process = Bun.spawn([
    'yt-dlp',
    '--skip-download',
    '--no-playlist',
    '--dump-single-json',
    `https://www.youtube.com/watch?v=${id}`
  ])

  const exitCode = await process.exited
  if (exitCode !== 0) return
  
  const output = await new Response(process.stdout).text()
  const json = JSON.parse(output)

  return {
    ...json,
    uploader_id: json.uploader_id || json.channel_id,
    uploader: json.uploader || json.channel,
    uploader_url: json.uploader_url || json.channel_url
  }
}

export async function uploadVideo (video: YtDlpVideo) {
  if (!video.id || !video.title || !video.uploader_id) {
    const cause = video.id
      ? video.title
        ? 'uploader_id'
        : 'title'
      : 'id'
    console.warn(`Video ${video.id} omitido. Causa: ${cause}`)
    return false
  }

  const uploadUTC = Temporal.Instant
    .fromEpochMilliseconds((video.timestamp ?? 0) * 1000)
    .toString()
  
  await db.execute({
    sql: `
      INSERT INTO videos (
        id,
        title,
        thumbnail,
        creator_id,
        duration,
        views,
        upload_utc_date
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `,
    args: [
      video.id,
      video.title,
      `thumbnails/${video.id}/default`,
      video.uploader_id,
      video.duration ?? 0,
      video.view_count ?? -1,
      uploadUTC
    ]
  })

  return true
}
