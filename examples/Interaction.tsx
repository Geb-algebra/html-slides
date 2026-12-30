import {useState} from 'react'
import {createPortal} from 'react-dom'
import './interactive-example.css'
import {useSlidePortal} from '@/runtime/portal'

export function Interaction() {
  const [text,setText] = useState('')
  const [open,setOpen] = useState(false)
  const portal = useSlidePortal()
  return <div className="agenda-form">
    <label htmlFor="meeting-topic">議題</label>
    <input className="agenda-input" id="meeting-topic"
      value={text} onChange={event => setText(event.target.value)}/>
    <button type="button" disabled={!text.trim()} onClick={() => setOpen(true)}>確認</button>
    {open && portal && createPortal(
      <div data-interactive="" role="dialog" aria-label="議題の確認"
        className="agenda-dialog">
        <div className="agenda-preview">
          <p>{text}</p>
          <button type="button" autoFocus onClick={() => setOpen(false)}>閉じる</button>
        </div>
      </div>,portal)}
  </div>
}

export function Diagram({expanded=false}:{expanded?:boolean}) {
  return <div className="decision-diagram" style={{justifyContent:expanded?'flex-end':'flex-start'}}>
    <svg data-id="decision" width={expanded?520:300} height={expanded?260:150} viewBox="0 0 300 150"
      role="img" aria-label="判断を共有" style={{transform:expanded?'rotate(4deg)':undefined}}>
      <rect width="300" height="150" rx="12" fill={expanded?'var(--accent)':'var(--primary)'}/>
      <text x="150" y="85" fontSize={expanded?12.5:21.333} fill="var(--primary-foreground)" textAnchor="middle">判断を共有</text>
    </svg>
  </div>
}
