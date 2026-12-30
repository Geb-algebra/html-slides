import {join,dirname} from 'node:path'
import {readFileSync} from 'node:fs'
import react from '@vitejs/plugin-react'
import {viteSingleFile} from 'vite-plugin-singlefile'
import {presentation,design} from './compiler.mjs'

export async function config(root,path,preview){
  const env=process.cwd()
  const read=()=>presentation(path,readFileSync(path,'utf8'),id=>design(root,id))
  const initial=await read()
  let selected=initial.template
  const packages=Object.keys(JSON.parse(readFileSync('package.json','utf8')).dependencies)
  return {
    root:env,configFile:false,publicDir:false,
    server:{host:'127.0.0.1',fs:{allow:[env,root,dirname(path),selected.dir]}},
    resolve:{dedupe:packages,alias:{'@':env}},
    plugins:[{
      name:'slides',enforce:'pre',
      resolveId(id, importer){
        if(id==='virtual:deck') return path
        if(id.startsWith('@design/')) return this.resolve(join(selected.dir,'assets',id.slice(8)),importer,{skipSelf:true})
      },
      async load(id){
        if(id===path){
          const {template,code}=await read()
          this.addWatchFile(template.file)
          return code+'\nexport { default as selectedDesign } from '+JSON.stringify(template.file)
        }
      },
      async handleHotUpdate(ctx){
        if(ctx.file===path||ctx.file===selected.file){
          const next=await read()
          if(next.template.dir!==selected.dir){
            selected=next.template
            ctx.server.config.server.fs.allow.push(selected.dir)
            ctx.server.moduleGraph.invalidateAll()
          }
          ctx.modules.forEach(m=>ctx.server.moduleGraph.invalidateModule(m))
          const deck=ctx.server.moduleGraph.getModuleById(path)
          if(deck) ctx.server.moduleGraph.invalidateModule(deck)
          ctx.server.ws.send({type:'full-reload'})
          return []
        }
      }
    },react(),!preview&&viteSingleFile()],
    build:{write:false,assetsInlineLimit:()=>true,chunkSizeWarningLimit:3000}
  }
}
