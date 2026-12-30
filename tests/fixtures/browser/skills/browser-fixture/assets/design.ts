import {createElement} from 'react'
import type {Design, MasterProps} from '@/runtime/types'

function Frame({children}: MasterProps) {
  return createElement('main',{style:{padding:32,fontFamily:'sans-serif'}},children)
}

export default {masters:{intro:Frame, exercise:Frame}} satisfies Design
