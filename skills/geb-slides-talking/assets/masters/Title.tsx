import {CoverArt,Mark} from "./Art"
import {asText,takeLeading} from '@/runtime/children'
import type {MasterProps} from '@/runtime/types'

export default function Title({children}:MasterProps) {
  const title=takeLeading(children,'h1')
  const author=takeLeading(title.rest,'p')
  const date=takeLeading(author.rest,'p')
  const dateText=asText(date.value)
  return <div className="cover-layout">
    <CoverArt/><Mark/>
    <h1 data-slot="title">{title.value}</h1>
    <div className="cover-meta">
      <span data-slot="author">{author.value}</span>
      <time data-slot="date" dateTime={dateText}>{dateText.replaceAll('-','.')}</time>
    </div>
  </div>
}
