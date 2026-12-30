import Title from './masters/Title'
import Content from './masters/Content'
import Chapter from './masters/Chapter'
import './theme.css'
import type {Design} from '@/runtime/types'
import {checkSlots,checkTextSize} from '@/runtime/checks'

export default {
  masters: {title: Title, chapter: Chapter, content: Content},
  animation: {duration: 0.42, easing: 'cubic-bezier(.22,.7,.25,1)'},
  validateSlide(slide,master){
    if(master==='title') return checkSlots(slide,['title','author','date'])
    if(master==='chapter') return checkSlots(slide,['title'],['summary'])
    return [
      ...checkSlots(slide,['title','lead','body']),
      ...checkTextSize(slide,'body',16,24)
    ]
  }
} satisfies Design
