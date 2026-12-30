import Title from './masters/Title'
import Content from './masters/Content'
import './theme.css'
import type {Design} from 'html-slides/runtime/types'
import {checkSlots,checkTextSize} from 'html-slides/runtime/checks'

export default {
  masters: {title: Title, content: Content},
  animation: {duration: 0.42, easing: 'cubic-bezier(.22,.7,.25,1)'},
  validateSlide(slide,master){
    if(master==='title') return checkSlots(slide,['title','author','date'])
    return [
      ...checkSlots(slide,['title','lead','body']),
      ...checkTextSize(slide,'body',16,24)
    ]
  }
} satisfies Design
