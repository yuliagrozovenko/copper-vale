import {build} from 'esbuild'
import {mkdir} from 'node:fs/promises'

await mkdir('models',{recursive:true})
await build({entryPoints:['scripts/export-heroes.mjs'],bundle:true,format:'esm',platform:'node',outfile:'.dev/export-heroes.mjs'})
await import('../.dev/export-heroes.mjs')
