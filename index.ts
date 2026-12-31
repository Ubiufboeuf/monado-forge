import { SERVER_ASSETS_PATH, SERVER_STREAMS_PATH } from './src/constants/env'
import { addVideoFromFile } from './src/modes/add'

const file = '/home/mango/Downloads/Φ² [b9IkzWO63Fg] [audio opus 160k].opus'

async function main () {
  addVideoFromFile(file, {
    streamsPath: SERVER_STREAMS_PATH,
    assetsPath: SERVER_ASSETS_PATH
  })
}

main()
