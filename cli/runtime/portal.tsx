import {createContext,useContext} from 'react'
export const PortalTarget=createContext<HTMLElement|null>(null)
export const useSlidePortal=()=>useContext(PortalTarget)
