import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'

export async function downloadAvatar (id: string, channelUrl: string, assetsDirectory: string) {
  const creatorAssetsDirectory = join(assetsDirectory, 'creators', id)
  const avatarPath = join(creatorAssetsDirectory, 'avatar.webp')
  const avatarExists = await Bun.file(avatarPath).exists()

  if (avatarExists) return

  const result = Bun.spawnSync([
    'yt-dlp',
    '--dump-single-json',
    '--skip-download',
    '--playlist-items', '0',
    channelUrl
  ])

  if (result.exitCode !== 0) {
    console.warn('No se pudieron conseguir los datos del creador')
    return
  }

  const json = JSON.parse(result.stdout.toString())
  console.log(json)

  const avatar = json.thumbnails.find(({ id }: { id: string }) => id === 'avatar_uncropped' || id.includes('avatar'))
  if (!avatar.url) {
    console.warn('No se encontró el avatar')
    return
  }

  const res = await fetch(avatar.url)
  if (!res.ok) {
    console.warn('No se pudo descargar el avatar')
    return
  }

  await mkdir(creatorAssetsDirectory, { recursive: true })

  const process = Bun.spawn(['ffmpeg', '-i', 'pipe:0', avatarPath], { stdin: res })
  if (await process.exited !== 0) {
    console.warn('No se pudo convertir el avatar')
    return
  }
  
  console.log('Avatar descargado')
}
