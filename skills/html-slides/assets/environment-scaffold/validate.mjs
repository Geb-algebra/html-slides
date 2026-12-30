import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'

export async function validate(file) {
  const browser=await chromium.launch({executablePath:process.env.SLIDES_CHROMIUM})
  const errors=[]
  try {
    const page=await browser.newPage({viewport:{width:1280,height:776},offline:true,reducedMotion:'reduce'})
    page.on('pageerror',error=>errors.push(error.message))
    page.on('request',request=>{
      if(/^https?:/.test(request.url())&&process.env.SLIDES_ALLOW_NETWORK!=='1')
        errors.push('Network dependency: '+request.url())
    })
    await page.goto(pathToFileURL(file).href)
    await page.locator('[data-ready=true]').waitFor({timeout:10000})
    const count=await page.locator('[data-pages] > section').count()
    for(let i=0;i<count;i++){
      const failures=await page.locator('[data-active]').evaluate(slide=>{
        const failures=[]
        if(slide.offsetWidth!==1280||slide.offsetHeight!==720) failures.push('Slide must measure 1280 × 720px')
        const ids=new Set()
        for(const el of slide.querySelectorAll('[data-id]')){
          if(!el.dataset.id||ids.has(el.dataset.id)) failures.push('Invalid or duplicate data-id: '+el.dataset.id)
          ids.add(el.dataset.id)
        }
        slide.closest('[data-deck]').dispatchEvent(new CustomEvent('slides:validate',{detail:failures}))
        return failures
      })
      errors.push(...failures.map(message=>'Slide '+(i+1)+': '+message))
      if(i+1<count){
        await page.keyboard.press('ArrowRight')
        await page.locator('[data-slide-index="'+(i+2)+'"]').waitFor({timeout:3000})
      }
    }
    if(errors.length) throw Error(errors.join('\n'))
    console.log('Validated '+count+' slide(s) offline')
  } finally {
    await browser.close()
  }
}
