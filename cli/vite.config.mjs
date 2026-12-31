import {join,dirname,isAbsolute} from 'node:path'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import tailwind from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import {viteSingleFile} from 'vite-plugin-singlefile'
import {projectPaths} from './project.mjs'
import {presentation,design} from './compiler.mjs'

const env=dirname(fileURLToPath(import.meta.url))
const packages=dirname(env)
const runtimeImport=/^(?:html-slides|@)\/runtime\//
const bareImport=/^(?![./\0]|[\w+.-]+:)/

export async function config(root,path,preview,cacheDir){
  const project=projectPaths(path)
  const read=()=>presentation(path,readFileSync(path,'utf8'),id=>design(root,id))
  const initial=await read()
  let selected=initial.template
  return {
    root:env,cacheDir,configFile:false,publicDir:false,
    server:{host:'127.0.0.1',fs:{allow:[packages,root,dirname(path),selected.dir]}},
    resolve:{dedupe:['react','react-dom','tailwindcss']},
    plugins:[{
      name:'slides',enforce:'pre',
      configureServer(server){
        server.watcher.add([path,selected.file])
      },
      async resolveId(id, importer, options){
        const resolve=(source,from=importer)=>this.resolve(source,from,{...options,skipSelf:true})
        if(id==='virtual:deck') return path
        if(runtimeImport.test(id)) return resolve(join(env,id.replace(runtimeImport,'runtime/')))
        if(id.startsWith('@design/')) return resolve(join(selected.dir,'assets',id.slice(8)))
        if(!importer || !isAbsolute(importer) || importer.startsWith(env+'/') || !bareImport.test(id)) return
        const alias=project.resolve(id,importer)
        if(alias) return resolve(alias)
        return await resolve(id) ?? await resolve(id,path) ?? resolve(id,join(root,'package.json'))
      },
      async load(id){
        if(id===path){
          const {template,code,pageCount}=await read()
          this.addWatchFile(template.file)
          if(project.file) this.addWatchFile(project.file)
          for(const [name,version] of Object.entries(template.dependencies)){
            if(!await this.resolve(name,template.file))
              this.error('Design Skill dependency missing: '+name+'@'+version+' (install it in the project)')
          }
          return code+'\nexport const pageCount = '+pageCount+'\nexport { default as selectedDesign } from '+JSON.stringify(template.file)
        }
      },
      async handleHotUpdate(ctx){
        if(ctx.file===path||ctx.file===selected.file){
          const next=await read()
          if(next.template.dir!==selected.dir){
            selected=next.template
            ctx.server.config.server.fs.allow.push(selected.dir)
            ctx.server.watcher.add(selected.file)
            ctx.server.moduleGraph.invalidateAll()
          }
          ctx.modules.forEach(m=>ctx.server.moduleGraph.invalidateModule(m))
          const deck=ctx.server.moduleGraph.getModuleById(path)
          if(deck) ctx.server.moduleGraph.invalidateModule(deck)
          ctx.server.ws.send({type:'full-reload'})
          return []
        }
      }
    },react(),tailwind(),!preview&&viteSingleFile()],
    build:{write:false,assetsInlineLimit:()=>true,chunkSizeWarningLimit:3000}
  }
}
