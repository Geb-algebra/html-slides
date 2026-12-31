import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {dirname,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {spawnSync} from 'node:child_process'
import {chromium} from 'playwright'
import {cpSync,existsSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'

const here=dirname(fileURLToPath(import.meta.url))
const workspace=mkdtempSync(join(tmpdir(),'html-slides-browser-'))
let browser
try {
  cpSync(join(here,'fixtures/browser'),workspace,{recursive:true})
  const build=spawnSync(process.execPath,[join(here,'../cli/cli.mjs'),'build','slides.mdx'],{
    cwd:workspace,stdio:'inherit'
  })
  assert.equal(build.status,0)
  assert.equal(existsSync(join(workspace,'.slides')),false)
  browser=await chromium.launch({executablePath:process.env.SLIDES_CHROMIUM})
  const page=await browser.newPage({viewport:{width:1280,height:720},offline:true})
  page.setDefaultTimeout(5000)
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.goto(pathToFileURL(join(workspace,'slides.html')).href)
  await page.locator('[data-ready=true]').waitFor()
  assert.equal(await page.locator('[data-active]').getAttribute('data-master'),'intro')
  assert.equal(await page.locator('[data-active]').evaluate(page=>getComputedStyle(page).backgroundColor),'rgb(255, 255, 255)')
  assert.equal(await page.locator('[data-active] .slide-number').textContent(),'01 / 05')
  await page.getByRole('button',{name:'次のページ'}).click()
  await page.locator('[data-active][data-master=exercise]').waitFor()
  assert.equal(await page.locator('[data-active] .slide-number').textContent(),'02 / 05')
  await page.waitForFunction(()=>document.getAnimations().length===0)
  await page.getByRole('button',{name:'前のページ'}).click()
  await page.locator('[data-slide-index="1"]').waitFor()
  assert.equal(await page.evaluate(()=>document.activeElement.hasAttribute('data-next')),true)
  await page.waitForFunction(()=>document.getAnimations().length===0)
  await page.getByRole('button',{name:'次のページ'}).click()
  await page.locator('[data-slide-index="2"]').waitFor()
  await page.waitForFunction(()=>document.getAnimations().length===0)
  await page.getByRole('button',{name:'次のページ'}).click()
  await page.locator('[data-slide-index="3"]').waitFor()
  await page.waitForFunction(()=>document.getAnimations().length===0)
  const input=page.getByLabel('議題',{exact:true})
  await input.fill('試行の条件')
  await input.press('ArrowRight')
  assert.equal(await page.locator('[data-deck]').getAttribute('data-slide-index'),'3')
  await page.getByRole('button',{name:'確認',exact:true}).click()
  const dialog=page.getByRole('dialog')
  assert.match(await dialog.innerText(),/試行の条件/)
  await dialog.getByRole('button',{name:'閉じる'}).click()
  await input.blur()
  await page.keyboard.press('ArrowRight')
  await page.locator('[data-slide-index="4"]').waitFor()
  await page.waitForFunction(()=>document.getAnimations().length===0)
  await page.keyboard.press('ArrowRight')
  await page.locator('[data-slide-index="5"]').waitFor()
  assert.ok(await page.evaluate(()=>document.getAnimations().length>0))
  await page.waitForFunction(()=>document.getAnimations().length===0)
  await page.keyboard.press('ArrowLeft')
  await page.locator('[data-slide-index="4"]').waitFor()
  await page.waitForFunction(()=>document.getAnimations().length===0)
  await page.keyboard.press('ArrowLeft')
  await page.locator('[data-slide-index="3"]').waitFor()
  assert.equal(await input.inputValue(),'試行の条件')
  await page.setViewportSize({width:640,height:480})
  await page.waitForFunction(()=>document.querySelector('[data-pages]').getBoundingClientRect().width<640)
  const stage=await page.locator('[data-pages]').boundingBox()
  const frame=await page.locator('[data-slide-frame]').boundingBox()
  const controls=await page.locator('[data-deck-controls]').boundingBox()
  assert.ok(Math.abs(stage.height-stage.width*720/1280)<1)
  const tongue=await page.locator('[data-slide-frame-tongue]').boundingBox()
  assert.ok(stage.y+stage.height<controls.y)
  assert.ok(controls.y>=tongue.y && controls.y+controls.height<=tongue.y+tongue.height)
  assert.ok(Math.abs(tongue.x+tongue.width/2-(frame.x+frame.width/2))<1)
  const inner=await page.locator('[data-slide-frame-inner]').boundingBox()
  const innerTop=await page.locator('[data-slide-frame-inner]').evaluate(element=>{
    const style=getComputedStyle(element)
    return parseFloat(style.paddingTop)+parseFloat(style.borderTopWidth)
  })
  assert.ok(Math.abs(stage.y-inner.y-innerTop)<1)
  assert.notEqual(await page.locator('[data-slide-frame]').evaluate(element=>getComputedStyle(element).filter),'none')
  assert.match(await page.locator('[data-slide-frame-inner]').evaluate(element=>getComputedStyle(element).boxShadow),/inset/)
  assert.equal(await page.locator('[data-slide-frame] > [data-slide-frame-tongue] > nav').count(),1)
  for (const selector of ['[data-page][data-active]','[data-slide-frame]','[data-deck-controls]']) {
    assert.notEqual(await page.locator(selector).evaluate(element=>getComputedStyle(element).position),'absolute')
  }
  const theme=await page.locator('[data-slide-frame-inner]').evaluate(element=>{
    const style=getComputedStyle(element)
    const probe=document.createElement('span')
    probe.style.backgroundColor='var(--viewer-color-muted)'
    probe.style.borderTopColor='var(--viewer-color-border)'
    element.append(probe)
    const tokens=getComputedStyle(probe)
    const result={
      background:style.backgroundColor,
      border:style.borderTopColor,
      mutedToken:tokens.backgroundColor,
      borderToken:tokens.borderTopColor
    }
    probe.remove()
    return result
  })
  assert.equal(theme.background,theme.mutedToken)
  assert.equal(theme.border,theme.borderToken)
  await page.getByRole('button',{name:'全画面表示'}).click()
  await page.waitForFunction(()=>Boolean(document.fullscreenElement))
  await page.keyboard.press('f')
  await page.waitForFunction(()=>!document.fullscreenElement)
  await page.evaluate(()=>{
    window.print=()=>{document.body.dataset.printRequested='true'}
  })
  await page.getByRole('button',{name:'PDFに保存'}).click()
  await page.locator('body[data-print-requested=true]').waitFor({state:'attached'})
  await page.emulateMedia({media:'print'})
  assert.equal(await page.locator('[data-pages] > section:visible').count(),5)
  assert.equal(await page.locator('[data-deck-controls]').isVisible(),false)
  const pdf=await page.pdf({preferCSSPageSize:true,printBackground:true})
  assert.equal((pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)??[]).length,5)
  assert.deepEqual(errors,[])
  console.log('Offline interaction, Portal, transitions, preserved state and scaling passed')
} finally {
  await browser?.close()
  rmSync(workspace,{recursive:true,force:true})
}
