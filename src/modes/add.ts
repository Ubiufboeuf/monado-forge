import { join } from 'node:path'
import { connectedToDB, connectToDB, videoInDB } from '../config/db'
import { creatorInDB, uploadCreator } from '../lib/creators'
import { getVideoData, uploadVideo } from '../lib/videos'
import { kit } from '@yt-dlx/kit'
import { downloadThumbnail } from '../lib/assets'
import { readdir } from 'node:fs/promises'

interface Options {
  streamsPath: string | undefined
  assetsPath: string | undefined
}

const VIDEO_ID_REGEX = /\[([\w-]{11})\]\s+\[(?:audio|video) /

export async function addVideoFromFile (file: string | undefined, { assetsPath, streamsPath }: Options) {
  if (!file || !assetsPath || !streamsPath) {
    console.error('Faltan rutas para agregar el video')
    return
  }

  if (!connectedToDB) {
    await connectToDB()
  }

  const id = file.match(VIDEO_ID_REGEX)?.[1]
  if (!id) {
    console.error('No se encontró el ID del video')
    return
  }

  await downloadThumbnail(id, assetsPath)

  if (await videoInDB(id)) {
    console.log('El video ya está en la BD')
    return
  }

  const json = await getVideoData(id)

  if (!json || !json.uploader_id || !json.uploader || !json.uploader_url) {
    console.error('No se pudieron conseguir los datos del video')
    return
  }

  if (!await creatorInDB(json.uploader_id)) {
    await uploadCreator(json.uploader_id, json.uploader, json.uploader_url, assetsPath)
    console.log(`Creador ${json.uploader} subido`)
  } else { 
    console.log(`Creador ${json.uploader} ya en BD`)
  }

  try {
    await kit.fragmentFromFile(file, join(streamsPath, id))
  } catch (err) {
    console.error('Hubo un error fragmentando el video:', err)
    return
  }

  const success = await uploadVideo(json)
  if (!success) {
    console.error('Hubo un error subiendo el video')
    return
  }

  console.log('Video subido')
}

export async function addVideosFromDirectory (dir: string | undefined, { assetsPath, streamsPath }: Options) {
  if (!dir || !assetsPath || !streamsPath) {
    console.error('Faltan rutas para agregar el video')
    return
  }

  if (!connectedToDB) {
    await connectToDB()
  }

  const files = await readdir(dir, 'utf8')
  
  for (const file of files) {
    const id = file.match(VIDEO_ID_REGEX)?.[1]
    if (!id) continue

    console.log(`- ${id} -`)

    const filePath = join(dir, file)
    await addVideoFromFile(filePath, { assetsPath, streamsPath })
  }
}
