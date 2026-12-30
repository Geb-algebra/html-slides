import {takeLeading} from 'html-slides/runtime/children'
import type {MasterProps} from 'html-slides/runtime/types'

export default function Content({children}:MasterProps) {
  const title=takeLeading(children,'h1')
  const lead=takeLeading(title.rest,'p')
  return <div className="content-layout">
    <h2 data-slot="title">{title.value}</h2>
    <p data-slot="lead">{lead.value}</p>
    <div data-slot="body">{lead.rest}</div>
  </div>
}
