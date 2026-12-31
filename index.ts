import { FILE_PATH, SERVER_ASSETS_PATH, SERVER_STREAMS_PATH } from './src/constants/env'
import { addVideoFromFile } from './src/modes/add'

async function main () {
  addVideoFromFile(FILE_PATH, {
    streamsPath: SERVER_STREAMS_PATH,
    assetsPath: SERVER_ASSETS_PATH
  })
}

main()
