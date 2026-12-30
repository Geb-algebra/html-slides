export function checkSlots(slide:HTMLElement,required:string[],optional:string[]=[]) {
  const errors:string[]=[]
  const bounds=slide.getBoundingClientRect()
  for(const name of [...required,...optional]){
    const slot=slide.querySelector<HTMLElement>('[data-slot="'+name+'"]')
    if(!slot){
      if(required.includes(name)) errors.push('Missing '+name)
      continue
    }
    const rect=slot.getBoundingClientRect()
    if(rect.left<bounds.left-1||rect.top<bounds.top-1||rect.right>bounds.right+1||
      rect.bottom>bounds.bottom+1||slot.scrollHeight>slot.clientHeight+1||slot.scrollWidth>slot.clientWidth+1)
      errors.push(name+' overflows its region')
    if(required.includes(name)&&!slot.textContent?.trim()&&!slot.children.length) errors.push('Empty '+name)
  }
  return errors
}

export function checkTextSize(slide:HTMLElement,name:string,min:number,max:number) {
  const slot=slide.querySelector('[data-slot="'+name+'"]')
  if(!slot) return []
  const errors:string[]=[]
  const walker=document.createTreeWalker(slot,NodeFilter.SHOW_TEXT)
  while(walker.nextNode()){
    const node=walker.currentNode
    const parent=node.parentElement
    if(!parent||!node.textContent?.trim()||parent.closest('[data-ux-demo],script,style,[hidden],title,desc')) continue
    let size=parseFloat(getComputedStyle(parent).fontSize)
    const matrix=parent instanceof SVGGraphicsElement?parent.getScreenCTM():null
    if(matrix) size*=Math.hypot(matrix.c,matrix.d)
    const range=document.createRange()
    range.selectNodeContents(node)
    const rect=range.getBoundingClientRect()
    if(rect.width&&rect.height&&(size<min-.1||size>max+.1))
      errors.push(name+' font size: '+size.toFixed(1)+'px ('+node.textContent.trim().slice(0,30)+')')
  }
  return errors
}
