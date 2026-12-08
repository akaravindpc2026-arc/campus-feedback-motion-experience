import type Lenis from 'lenis'

let instance: Lenis | null = null
export const setLenis = (l: Lenis | null): void => {
  instance = l
}
export const getLenis = (): Lenis | null => instance

export function scrollToId(id: string): void {
  const el = document.getElementById(id)
  if (!el) return
  const l = getLenis()
  if (l) l.scrollTo(el, { offset: 0, duration: 1.6 })
  else el.scrollIntoView({ behavior: 'smooth' })
}
