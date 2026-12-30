import {useState,type ReactNode} from 'react'
import {createRoot} from 'react-dom/client'
import './base.css'
import Deck,* as data from 'virtual:deck'
import {PortalTarget} from './portal'

const {selectedDesign}=data

function SlidesMasterHost({master,children}:{master:string,children?:ReactNode}){
  const [portal,setPortal]=useState<HTMLDivElement|null>(null)
  const Master=selectedDesign.masters[master]
  return <section data-page="" data-master={master}>
    <PortalTarget.Provider value={portal}>
      <Master>{children}</Master>
      <div ref={setPortal} data-portal=""/>
    </PortalTarget.Provider>
  </section>
}
const root=createRoot(document.getElementById('root')!)
root.render(<div data-deck="" ><div data-pages=""><Deck components={{SlidesMasterHost}}/></div>
  <nav data-deck-controls="" aria-label="スライド操作">
    <button type="button" data-previous="" aria-label="前のページ">←</button>
    <button type="button" data-next="" aria-label="次のページ">→</button>
    <button type="button" data-fullscreen="">全画面表示</button>
    <button type="button" data-print="">PDFに保存</button>
    <span data-fullscreen-status="" role="status"/>
  </nav>
</div>)

async function start() {
  const host = document.querySelector<HTMLElement>('[data-deck]')
  if (!host) {
    requestAnimationFrame(start)
    return
  }
  await document.fonts.ready
  const stage = host.querySelector<HTMLElement>('[data-pages]')!
  const pages = [...stage.querySelectorAll<HTMLElement>(':scope > section')]
  const previous=host.querySelector<HTMLButtonElement>('[data-previous]')!
  const nextButton=host.querySelector<HTMLButtonElement>('[data-next]')!
  const fullscreenButton=host.querySelector<HTMLButtonElement>('[data-fullscreen]')!
  const fullscreenStatus=host.querySelector<HTMLElement>('[data-fullscreen-status]')!
  const total=String(pages.length).padStart(2,'0')
  pages.forEach((page,i)=>{
    const number=document.createElement('span')
    number.className='slide-number'
    number.setAttribute('aria-label','ページ '+(i+1)+' / '+pages.length)
    number.textContent=String(i+1).padStart(2,'0')+' / '+total
    page.append(number)
  })
  const key = 'slides:' + location.pathname
  let index = import.meta.env.DEV ? Number(sessionStorage.getItem(key)) || 0 : 0

  function show(next: number) {
    index = Math.min(Math.max(next, 0), pages.length - 1)
    pages.forEach((page, i) => {
      page.inert = i !== index
      page.toggleAttribute('data-active', i === index)
      page.setAttribute('aria-hidden', String(i !== index))
    })
    const focused=document.activeElement
    previous.disabled=index===0
    nextButton.disabled=index===pages.length-1
    if(focused===previous&&previous.disabled&&!nextButton.disabled) nextButton.focus()
    if(focused===nextButton&&nextButton.disabled&&!previous.disabled) previous.focus()
    host!.dataset.slideIndex = String(index + 1)
    if (import.meta.env.DEV) sessionStorage.setItem(key, String(index))
  }

  function fit() {
    stage.style.setProperty('--scale', String(Math.min(host!.clientWidth / 1280, (host!.clientHeight - (document.fullscreenElement ? 0 : 56)) / 720)))
  }

  let transition: ViewTransition | undefined
  function move(delta: number) {
    const next = index + delta
    if (!pages[next] || transition) return
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      show(next)
      return
    }
    const named: HTMLElement[] = []
    for (const page of [pages[index], pages[next]]) {
      const ids = new Set<string>()
      for (const node of page.querySelectorAll<HTMLElement>('[data-id]')) {
        const id = node.getAttribute('data-id')!
        if (!id || ids.has(id)) continue
        ids.add(id)
        node.style.setProperty('view-transition-name', 'slide-' + Array.from(id, c => c.codePointAt(0)!.toString(16)).join('-'))
        named.push(node)
      }
    }
    transition = document.startViewTransition(() => show(next))
    void transition.finished.catch(() => {}).finally(() => {
      named.forEach(node => node.style.removeProperty('view-transition-name'))
      transition = undefined
    })
  }

  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
      fullscreenStatus.textContent=''
    } catch {
      fullscreenStatus.textContent='全画面表示を切り替えられませんでした。'
    }
  }

  previous.onclick=()=>move(-1)
  nextButton.onclick=()=>move(1)
  fullscreenButton.disabled=!document.fullscreenEnabled
  fullscreenButton.onclick=()=>void fullscreen()
  host.querySelector<HTMLButtonElement>('[data-print]')!.onclick=()=>window.print()
  document.addEventListener('fullscreenchange',()=>{
    fit()
    if(document.fullscreenElement&&document.activeElement===fullscreenButton) fullscreenButton.blur()
  })

  host.addEventListener('slides:validate',event=>{
    const report=(event as CustomEvent<string[]>).detail
    const slide=pages[index]
    if(selectedDesign.validateSlide) report.push(...selectedDesign.validateSlide(slide,slide.dataset.master!))
  })

  show(index)
  fit()
  new ResizeObserver(fit).observe(host)
  document.documentElement.style.setProperty('--transition-duration', (selectedDesign.animation?.duration ?? 0.42) + 's')
  document.documentElement.style.setProperty('--transition-easing', selectedDesign.animation?.easing ?? 'ease-in-out')
  document.title = data.design
  document.addEventListener('keydown', event => {
    const target=event.target as Element
    if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey ||
      !target.closest('[data-deck-controls]')&&target.closest('input,button,a,textarea,select,[contenteditable],[role=dialog],[role=slider],[data-interactive],video,audio')) return
    switch (event.key.toLowerCase()) {
      case 'arrowleft': case 'arrowup': move(-1); break
      case 'arrowright': case 'arrowdown': move(1); break
      case 'f': if(document.fullscreenEnabled&&!event.repeat) void fullscreen(); break
      default: return
    }
    event.preventDefault()
  })
  host.dataset.ready = 'true'
}
void start()
