import {build,createServer} from 'vite'
import {writeFileSync,mkdtempSync,renameSync,rmSync} from 'node:fs'
import {dirname,join} from 'node:path'
import {tmpdir} from 'node:os'
import {config} from './vite.config.mjs'
import {validate} from './validate.mjs'

const [action,path,root]=process.argv.slice(2)
if(!path.endsWith('.mdx')) throw Error('Expected .mdx')
const options=await config(root,path,action==='preview')
if(action==='preview'){
  const server=await createServer(options)
  await server.listen()
  server.printUrls()
}else{
  const {output}=await build(options)
  if(output.length!==1||output[0].fileName!=='index.html') throw Error('Expected single HTML')
  const dir=mkdtempSync(join(tmpdir(),'slides-'))
  try{
    const file=join(dir,'index.html')
    writeFileSync(file,output[0].source)
    await validate(file)
    if(action==='build'){
      const dest=path.replace(/\.mdx$/,'.html')
      const staging=mkdtempSync(join(dirname(dest),'.slides-output-'))
      try {
        const staged=join(staging,'presentation.html')
        writeFileSync(staged,output[0].source)
        renameSync(staged,dest)
      } finally {
        rmSync(staging,{recursive:true,force:true})
      }
      console.log(dest)
    }
  }finally{rmSync(dir,{recursive:true,force:true})}
}
