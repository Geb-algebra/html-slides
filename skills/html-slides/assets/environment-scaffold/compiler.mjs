import {compile} from '@mdx-js/mdx'
import gfm from 'remark-gfm'
import directive from 'remark-directive'
import {existsSync,readFileSync,realpathSync} from 'node:fs'
import {join} from 'node:path'
import {homedir} from 'node:os'
import ts from 'typescript'

export function design(root,id){
  if(!/^[a-z0-9][a-z0-9-]*$/.test(id)) throw Error('Invalid design: '+id)
  for(const paths of [
    [process.env.SLIDES_SKILLS],
    ['.agents','.claude','.codex'].map(dir=>join(root,dir,'skills')),
    [join(root,'skills')],
    ['.agents','.claude','.codex'].map(dir=>join(homedir(),dir,'skills'))
  ]){
    const matches=[...new Set(paths.filter(Boolean).map(p=>join(p,id)).filter(existsSync).map(p=>realpathSync(p)))]
    if(matches.length>1) throw Error('Ambiguous design: '+matches.join(', '))
    if(!matches.length) continue
    const dir=matches[0], file=join(dir,'assets/design.ts')
    if(!existsSync(join(dir,'SKILL.md'))) throw Error('Missing SKILL.md: '+dir)
    const src=ts.createSourceFile(file,readFileSync(file,'utf8'),ts.ScriptTarget.Latest)
    let obj=src.statements.find(ts.isExportAssignment)?.expression
    if(obj && ts.isSatisfiesExpression(obj)) obj=obj.expression
    const prop=name=>obj?.properties?.find(p=>p.name?.text===name)?.initializer
    const masters=prop('masters')
    if(!masters||!ts.isObjectLiteralExpression(masters)||!masters.properties.length||
      masters.properties.some(p=>typeof p.name?.text!=='string'))
      throw Error('design.ts must export a masters object with named entries: '+file)
    const dependencies=Object.fromEntries((prop('dependencies')?.properties ?? []).map(p=>[p.name?.text,p.initializer?.text]))
    for(const [name,version] of Object.entries(dependencies)){
      if(!existsSync(join(process.cwd(),'node_modules',name,'package.json')))
        throw Error('Design Skill dependency missing: '+name+'@'+version+' (add it in .slides)')
    }
    return {dir,file,masters:new Set(masters.properties.map(p=>p.name.text))}
  }
  throw Error('Design Skill が見つかりません: '+id)
}

export async function presentation(path,value,resolveDesign){
  let template
  function slides(){
    return (tree,file)=>{
      let designId
      const setup=[]
      const pages=[]
      for(const node of tree.children){
        if(node.type==='mdxjsEsm'){
          if(pages.length) file.fail('import/export は先頭に置いてください',node)
          setup.push(node)
          for(const statement of node.data.estree.body){
            if(statement.type==='ImportDeclaration') continue
            const declaration=statement.declaration
            if(declaration?.kind!=='const'||declaration.declarations.length!==1) file.fail('Use export const design',node)
            const {id,init}=declaration.declarations[0]
            if(designId||id.name!=='design'||init?.type!=='Literal'||typeof init.value!=='string'||!init.value.trim())
              file.fail('Design metadata must use export const design = "...";',node)
            designId=init.value
          }
        }else if(node.type==='containerDirective'){
          pages.push(node)
        }else{
          file.fail('スライドはトップレベルの :::マスター名 で囲んでください',node)
        }
      }
      if(!designId) file.fail('design が必要です')
      if(!pages.length) file.fail('スライドが必要です')
      try{template=resolveDesign(designId)}catch(e){file.fail(e.message)}
      tree.children=[...setup,...pages.map(node=>{
        if(!template.masters.has(node.name)) file.fail('未定義のスライドマスター: '+node.name,node)
        return {
          type:'mdxJsxFlowElement',
          name:'SlidesMasterHost',
          attributes:[{
            type:'mdxJsxAttribute',name:'master',value:node.name
          }],
          children:node.children,
          position:node.position
        }
      })]
    }
  }
  const result=await compile({path,value},{remarkPlugins:[gfm,directive,slides]})
  return {code:String(result),template}
}
