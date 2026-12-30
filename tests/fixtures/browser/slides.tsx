import {useState} from 'react'
import {createPortal} from 'react-dom'
import {useSlidePortal} from '@/runtime/portal'

export function Interaction() {
  const [value,setValue]=useState('')
  const [open,setOpen]=useState(false)
  const portal=useSlidePortal()
  return <>
    <label>議題 <input value={value} onChange={event=>setValue(event.target.value)}/></label>
    <button type="button" onClick={()=>setOpen(true)}>確認</button>
    {open&&portal&&createPortal(
      <div role="dialog" style={{background:'white',padding:24}}>
        <p>{value}</p>
        <button type="button" onClick={()=>setOpen(false)}>閉じる</button>
      </div>,portal
    )}
  </>
}

export function Diagram({expanded=false}:{expanded?:boolean}) {
  return <svg data-id="diagram" width={expanded?360:180} height="100" aria-label="図">
    <rect width="100%" height="100%" fill={expanded?'seagreen':'steelblue'}/>
  </svg>
}
