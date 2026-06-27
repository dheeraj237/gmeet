import { zipAFolder } from 'zip-a-folder'
import { resolve } from 'path'
import { fileURLToPath } from 'url'

const __dirname = fileURLToPath(new URL('.', import.meta.url))
const distDir = resolve(__dirname, '../dist')
const outZip = resolve(__dirname, '../meet-annotator.zip')

await zipAFolder.zip(distDir, outZip)
console.log(`Built: ${outZip}`)
