#!/usr/bin/env node
import {build,createServer} from 'vite'
import {writeFileSync,mkdtempSync,renameSync,rmSync} from 'node:fs'
import {dirname,join,resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {config} from './vite.config.mjs'
import {validate} from './validate.mjs'

const [action,input,...extra]=process.argv.slice(2)
const usage='Usage: html-slides <preview|validate|build> <presentation.mdx>\n       html-slides install-browser'
try {
  if (!action || action==='--help' || action==='-h') {
    console.log(usage)
  } else if (action==='install-browser' && !input) {
    const {spawnSync}=await import('node:child_process')
    const {createRequire}=await import('node:module')
    const require=createRequire(import.meta.url)
    const entry=join(dirname(require.resolve('playwright/package.json')),'cli.js')
    const result=spawnSync(process.execPath,[entry,'install','chromium'],{stdio:'inherit'})
    if(result.error) throw result.error
    process.exitCode=result.status ?? 1
  } else {
    if (!['preview','validate','build'].includes(action) || !input?.endsWith('.mdx') || extra.length)
      throw Error(usage)
    await run(action,resolve(input))
  }
} catch(error) {
  console.error(error.message)
  process.exitCode=1
}

async function run(action,path) {
  const dir=mkdtempSync(join(tmpdir(),'html-slides-'))
  let server
  try {
    const options=await config(process.cwd(),path,action==='preview',join(dir,'node_modules','.vite'))
    if(action==='preview'){
      server=await createServer(options)
      await server.listen()
      server.printUrls()
      await new Promise(done=>{
        const stop=()=>{
          process.off('SIGINT',stop)
          process.off('SIGTERM',stop)
          done()
        }
        process.prependOnceListener('SIGINT',stop)
        process.prependOnceListener('SIGTERM',stop)
      })
      return
    }
    const {output}=await build(options)
    if(output.length!==1||output[0].fileName!=='index.html') throw Error('Expected single HTML')
    const file=join(dir,'index.html')
    writeFileSync(file,output[0].source)
    await validate(file)
    if(action==='build'){
      const dest=path.replace(/\.mdx$/,'.html')
      const staging=mkdtempSync(join(dirname(dest),'.html-slides-output-'))
      try {
        const staged=join(staging,'presentation.html')
        writeFileSync(staged,output[0].source)
        renameSync(staged,dest)
      } finally {
        rmSync(staging,{recursive:true,force:true})
      }
      console.log(dest)
    }
  } finally {
    try { await server?.close() }
    finally { rmSync(dir,{recursive:true,force:true}) }
  }
}
