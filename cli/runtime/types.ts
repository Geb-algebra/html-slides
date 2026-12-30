import type {ComponentType,ReactNode} from 'react'

export type MasterProps={children?:ReactNode}

export interface Design {
  masters:Record<string,ComponentType<MasterProps>>
  dependencies?:Record<string,string>
  animation?:{duration:number,easing:string}
  validateSlide?:(slide:HTMLElement,master:string)=>string[]
}
