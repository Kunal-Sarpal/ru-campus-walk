import { appendFileSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/** Runs after a failed build too, which must show its own error. Some packages ship without their licence text. This adds it to the list the build writes from the others. */
function missingLicences(): Plugin {
  let out = ''
  return {
    name: 'missing-licences', apply: 'build',
    configResolved: (c) => { out = resolve(c.root, c.build.outDir) },
    closeBundle: (error) => { if (!error) appendFileSync(join(out, 'licences.txt'), readFileSync(new URL('scripts/licences-missing.txt', import.meta.url), 'utf8')) },
  }
}

export default defineConfig({ plugins: [react(), missingLicences()], base: './', build: { license: { fileName: 'licences.txt' } } })
