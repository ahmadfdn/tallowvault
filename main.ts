import { cpSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { buildDossier } from './vendor/makefun-game.ts'

const destination = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output')
const root = import.meta.dirname
const gallery = [
  '01_cover.jpg',
  '02_salt.jpg',
  '03_archive.jpg',
  '04_heart.jpg'
]
const expectedGallery = new Set(gallery)
for (const name of readdirSync(join(root, 'screenshots'))) {
  if (!expectedGallery.has(name)) throw new Error('Unexpected gallery file ' + name)
}

function copyGame() {
  const directory = join(root, 'game')
  for (const entry of readdirSync(directory, {recursive: true, withFileTypes: true})) {
    const file = join(entry.parentPath, entry.name)
    const path = relative(directory, file)
    if (!entry.isFile() && !entry.isDirectory()) throw Error('Unsupported entry ' + path)
    if (Buffer.byteLength(path) > 240) throw Error('Path exceeds host limit ' + path)
    if (entry.isFile() && statSync(file).size > 25 * 1024 ** 2) {
      throw Error('Asset exceeds host limit ' + path)
    }
  }
  cpSync(directory, join(destination, 'game'), {recursive: true})
}

function copyGallery() {
  const target = join(destination, 'screenshots')
  mkdirSync(target, {recursive: true})
  for (const file of gallery) {
    const source = join(root, 'screenshots', file)
    if (statSync(source).size > 256000) throw Error('Frame over 250 KiB ' + file)
    cpSync(source, join(target, file))
  }
}

mkdirSync(destination, {recursive: true})
copyGame()
copyGallery()
const dossier = buildDossier(destination, {
  game_max_files: 993,
  game_max_bytes: 48 * 1024 ** 2,
  game_path_max_bytes: 240,
  screenshots: {max: gallery.length, max_bytes: 256000},
  text_max_bytes: 160 * 1024
})
if (dossier.length > 1572864) throw Error('Dossier exceeds competition budget')
writeFileSync(join(destination, 'dossier.json'), dossier)
