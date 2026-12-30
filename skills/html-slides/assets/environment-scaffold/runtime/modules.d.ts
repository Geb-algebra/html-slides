declare module 'virtual:deck' {
  export const selectedDesign:import('./types').Design
  export const design:string
  export default function Deck(props:{components:Record<string,unknown>}):import('react').ReactNode
}
