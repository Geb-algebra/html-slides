import assert from 'node:assert/strict'
import {cpSync,existsSync,mkdirSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {dirname,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {onTestFinished,test} from 'vitest'
import {build} from 'vite'
import {config} from '../cli/vite.config.mjs'

test('deck-local aliases, project dependencies and Tailwind are bundled into one HTML',async()=>{
  const root=mkdtempSync(join(tmpdir(),'html-slides-project-'))
  onTestFinished(()=>rmSync(root,{recursive:true,force:true}))
  const write=(name,content)=>{
    const path=join(root,name)
    mkdirSync(dirname(path),{recursive:true})
    writeFileSync(path,content)
  }

  cpSync(join(dirname(fileURLToPath(import.meta.url)),'fixtures/browser/skills'),join(root,'skills'),{recursive:true})
  write('node_modules/deck-utils/package.json',JSON.stringify({name:'deck-utils',type:'module',exports:'./index.js'}))
  write('node_modules/deck-utils/index.js',"export const prefix='external-package:'")
  write('a/b/tsconfig.json',JSON.stringify({compilerOptions:{paths:{'@/*':['./d/src/*']}}}))

  for(const [directory,label] of [['c','deck-local'],['d','inherited-config']]){
    const deck='a/b/'+directory
    if(directory==='c')
      write(deck+'/tsconfig.json',JSON.stringify({compilerOptions:{paths:{'@/*':['./src/*']}}}))
    write(deck+'/src/lib/utils.ts','export const label='+JSON.stringify(label))
    write(deck+'/deck.css','@import "tailwindcss" source("./");')
    write(deck+'/button.tsx',[
      "import { label } from '@/lib/utils'",
      "import { prefix } from 'deck-utils'",
      'export default function Button(){ return <button className="bg-[#123456]">{prefix}{label}</button> }',
    ].join('\n'))
    write(deck+'/slides.mdx',[
      "import Button from './button'",
      "import './deck.css'",
      "export const design = 'browser-fixture'",
      '',
      ':::intro',
      '## Example',
      '',
      '<Button />',
      ':::',
      '',
    ].join('\n'))
    const options=await config(root,join(root,deck,'slides.mdx'),false,join(root,'cache'))
    const {output}=await build({...options,logLevel:'silent'})
    assert.equal(output.length,1)
    assert.match(output[0].source,new RegExp(label))
    assert.match(output[0].source,/external-package:/)
    assert.match(output[0].source,/background-color:\s*#123456/)
    assert.equal(existsSync(join(root,'.slides')),false)
  }
})
