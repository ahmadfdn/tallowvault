import { cpSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { buildDossier } from './vendor/makefun-game.ts'

const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output'
mkdirSync(output, { recursive: true })
for (const folder of ['game', 'screenshots']) {
  cpSync(join(import.meta.dirname, folder), join(output, folder), { recursive: true })
}
const record = buildDossier(output, {
  text_max_bytes: 163840,
  screenshots: {max: 4, max_bytes: 256000},
  game_max_files: 993, game_max_bytes: 50331648, game_path_max_bytes: 240
})
if (record.byteLength > 1572864) throw Error('Dossier exceeds 1.5 MiB')
writeFileSync(join(output, 'dossier.json'), record)
