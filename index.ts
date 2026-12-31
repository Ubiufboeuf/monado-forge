import { ORIGIN_DIRECTORY, SERVER_ASSETS_PATH, SERVER_STREAMS_PATH } from './src/constants/env'
import { addVideosFromDirectory } from './src/modes/add'

async function main () {
  addVideosFromDirectory(ORIGIN_DIRECTORY, {
    streamsPath: SERVER_STREAMS_PATH,
    assetsPath: SERVER_ASSETS_PATH
  })
}

main()
