import {Children,isValidElement,type ReactNode} from 'react'

export function takeLeading(children:ReactNode,tag:string) {
  const nodes=Children.toArray(children)
  const first=nodes[0]
  if(isValidElement<{children?:ReactNode}>(first)&&first.type===tag)
    return {value:first.props.children,rest:nodes.slice(1)}
  return {value:undefined,rest:nodes}
}

export function asText(value:ReactNode):string {
  return Children.toArray(value).map(node=>{
    if(isValidElement<{children?:ReactNode}>(node)) return asText(node.props.children)
    return typeof node==='string'||typeof node==='number'?String(node):''
  }).join('')
}
