import {cpSync,existsSync,mkdtempSync,readFileSync,renameSync,rmSync,writeFileSync} from 'node:fs'
import {resolve,join} from 'node:path'

export const root=process.cwd()
export const env=resolve(root,'.slides')
const scaffold=resolve(import.meta.dir,'../assets/environment-scaffold')
export function initialize(){
  const file=join(env,'package.json')
  if(!existsSync(env)){
    const staging=mkdtempSync(join(root,'.slides-init-'))
    try {
      cpSync(scaffold,staging,{recursive:true,filter:path=>!path.endsWith('/node_modules')})
      try { renameSync(staging,env) }
      catch(error) { if(!existsSync(env)) throw error }
    } finally {
      rmSync(staging,{recursive:true,force:true})
    }
  }
  if(!existsSync(file)) throw Error('.slides が既に存在します。内容を確認してください。')
  const pkg=JSON.parse(readFileSync(file,'utf8'))
  if(pkg.name!=='html-slides-environment'||pkg.version!==JSON.parse(readFileSync(join(scaffold,'package.json'),'utf8')).version)
    throw Error('共有環境のバージョンが異なります。移行前に既存資料への影響を確認してください。')
  if(Object.keys(pkg.dependencies).some(name=>!existsSync(join(env,'node_modules',name,'package.json')))){
    const result=Bun.spawnSync(['bun','install','--frozen-lockfile'],{cwd:env,stdout:'inherit',stderr:'inherit'})
    if(result.exitCode) process.exit(result.exitCode)
  }
}
if(import.meta.main) initialize()
export async function run(action:string){
  const file=process.argv[2]
  if(!file||file==='--help'){
    console.log('bun '+action+'.ts <presentation.mdx>  (workspace root)')
    process.exit(file?0:1)
  }
  initialize()
  const proc=Bun.spawn(['bun',join(env,'cli.mjs'),action,resolve(file),root],{cwd:env,stdout:'inherit',stderr:'inherit'})
  process.on('SIGINT',()=>proc.kill())
  process.on('SIGTERM',()=>proc.kill())
  process.exit(await proc.exited)
}
