import { build } from 'esbuild'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import fs from 'node:fs'

const dir = path.dirname(fileURLToPath(import.meta.url))
const outfile = path.join(dir, '.bundle.test.mjs')

await build({
  entryPoints: [path.join(dir, 'app.test.js')],
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node20',
  outfile,
  logLevel: 'error',
})

const result = spawnSync(process.execPath, ['--test', outfile], { stdio: 'inherit' })
fs.rmSync(outfile, { force: true })
process.exit(result.status ?? 1)
