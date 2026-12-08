import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { isCoarsePointer } from '../lib/device'

/** Subtle two-part cursor: a dot that tracks tightly and a ring that lags and grows over interactive elements. */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isCoarsePointer() || !dot.current || !ring.current) return
    const dx = gsap.quickTo(dot.current, 'x', { duration: 0.12, ease: 'power3.out' })
    const dy = gsap.quickTo(dot.current, 'y', { duration: 0.12, ease: 'power3.out' })
    const rx = gsap.quickTo(ring.current, 'x', { duration: 0.5, ease: 'power3.out' })
    const ry = gsap.quickTo(ring.current, 'y', { duration: 0.5, ease: 'power3.out' })

    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      dx(e.clientX)
      dy(e.clientY)
      rx(e.clientX)
      ry(e.clientY)
      gsap.to([dot.current, ring.current], { opacity: 1, duration: 0.3, overwrite: 'auto' })
    }
    const over = (e: PointerEvent) => {
      const hot = (e.target as HTMLElement | null)?.closest('a,button,textarea,[data-cursor]')
      gsap.to(ring.current, { scale: hot ? 1.9 : 1, duration: 0.35, ease: 'power3.out' })
      gsap.to(dot.current, { scale: hot ? 0.4 : 1, duration: 0.25 })
    }
    const leave = () => gsap.to([dot.current, ring.current], { opacity: 0, duration: 0.3 })

    window.addEventListener('pointermove', move)
    window.addEventListener('pointerover', over)
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerover', over)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [])

  if (isCoarsePointer()) return null
  return (
    <>
      <div
        ref={ring}
        className="pointer-events-none fixed left-0 top-0 z-[90] -ml-5 -mt-5 h-10 w-10 rounded-full border border-ink/40 opacity-0 mix-blend-difference"
        style={{ borderColor: '#fff' }}
      />
      <div
        ref={dot}
        className="pointer-events-none fixed left-0 top-0 z-[90] -ml-[3px] -mt-[3px] h-[6px] w-[6px] rounded-full bg-white opacity-0 mix-blend-difference"
      />
    </>
  )
}
