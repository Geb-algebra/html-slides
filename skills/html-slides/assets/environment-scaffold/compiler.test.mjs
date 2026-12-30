import {expect,test} from 'bun:test'
import {presentation} from './compiler.mjs'

function compile(source) {
  return presentation('test.mdx',"export const design = 'test'\n\n"+source,()=>({masters:new Set(['diagram','note'])}))
}

test('directives choose arbitrary masters in document order',async()=>{
  const {code}=await compile(':::note\n# A\n\nParagraph.\n:::\n\n:::diagram\n\n\`\`\`text\n---\n\`\`\`\n:::\n\n:::note\nLast.\n:::')
  expect(code.match(/master: "(note|diagram)"/g)).toEqual(['master: "note"','master: "diagram"','master: "note"'])
  expect(code).toContain('---')
  expect(code).toContain('Paragraph.')
})

test('an unknown master is reported at its directive',async()=>{
  await expect(compile(':::unknown\nExample\n:::')).rejects.toThrow('未定義のスライドマスター: unknown')
})

test('top-level content requires a slide directive',async()=>{
  await expect(compile('# Heading\n\n---\n\nAnother slide.')).rejects.toThrow('トップレベル')
})

test('masters receive JSX and Markdown from the same directive',async()=>{
  const {code}=await compile(':::diagram\n### Details\n\n<Demo />\n:::')
  expect(code).toContain('_components.h3')
  expect(code).toContain('_jsx(Demo')
})
