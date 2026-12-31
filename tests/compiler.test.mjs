import {test} from 'vitest'
import assert from 'node:assert/strict'
import {presentation} from '../cli/compiler.mjs'

function compile(source) {
  return presentation('test.mdx',"export const design = 'test'\n\n"+source,()=>({masters:new Set(['diagram','note'])}))
}

test('directives choose arbitrary masters in document order',async()=>{
  const {code,pageCount}=await compile(':::note\n# A\n\nParagraph.\n:::\n\n:::diagram\n\n\`\`\`text\n---\n\`\`\`\n:::\n\n:::note\nLast.\n:::')
  assert.deepEqual(code.match(/master: "(note|diagram)"/g), ['master: "note"','master: "diagram"','master: "note"'])
  assert.deepEqual(code.match(/pageIndex: "[0-2]"/g), ['pageIndex: "0"','pageIndex: "1"','pageIndex: "2"'])
  assert.equal(pageCount,3)
  assert.ok(code.includes('---'))
  assert.ok(code.includes('Paragraph.'))
})

test('an unknown master is reported at its directive',async()=>{
  await assert.rejects(compile(':::unknown\nExample\n:::'), /未定義のスライドマスター: unknown/)
})

test('top-level content requires a slide directive',async()=>{
  await assert.rejects(compile('# Heading\n\n---\n\nAnother slide.'), /トップレベル/)
})

test('masters receive JSX and Markdown from the same directive',async()=>{
  const {code}=await compile(':::diagram\n### Details\n\n<Demo />\n:::')
  assert.ok(code.includes('_components.h3'))
  assert.ok(code.includes('_jsx(Demo'))
})
