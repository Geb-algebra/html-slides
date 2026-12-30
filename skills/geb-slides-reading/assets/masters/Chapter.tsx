import {CoverArt,Mark} from './Art'
import {takeLeading} from '@/runtime/children'
import type {MasterProps} from '@/runtime/types'

export default function Chapter({children}:MasterProps) {
  const title=takeLeading(children,'h1')
  const summary=takeLeading(title.rest,'p')
  return <div className="cover-layout chapter-layout">
    <CoverArt/>
    <Mark/>
    <h1 data-slot="title">{title.value}</h1>
    {summary.value && <p data-slot="summary">{summary.value}</p>}
  </div>
}
