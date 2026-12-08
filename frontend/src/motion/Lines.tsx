import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { prefersReducedMotion } from '../lib/device'

/**
 * Editorial masked line reveal: each line slides up from behind an overflow mask.
 * trigger="load" waits for `when`; trigger="view" plays once when scrolled into view.
 */
export default function Lines({
  lines,
  className = '',
  trigger = 'view',
  when = true,
  delay = 0,
  stagger = 0.09,
  as: Tag = 'div',
}: {
  lines: ReactNode[]
  className?: string
  trigger?: 'load' | 'view'
  when?: boolean
  delay?: number
  stagger?: number
  as?: 'div' | 'h1' | 'h2' | 'h3' | 'p'
}) {
  const ref = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const inners = el.querySelectorAll<HTMLElement>('[data-line-inner]')
    if (prefersReducedMotion()) {
      gsap.set(inners, { yPercent: 0 })
      return
    }
    gsap.set(inners, { yPercent: 115 })
    const play = () =>
      gsap.to(inners, { yPercent: 0, duration: 1.15, ease: 'expo.out', stagger, delay })

    if (trigger === 'load') {
      if (when) play()
      return
    }
    const st = ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: play })
    return () => st.kill()
  }, [trigger, when, delay, stagger])

  const Comp = Tag as 'div'
  return (
    <Comp ref={ref as React.RefObject<HTMLDivElement>} className={className}>
      {lines.map((line, i) => (
        <span key={i} className="block overflow-hidden pb-[0.1em] -mb-[0.1em]">
          <span data-line-inner className="block will-change-transform">
            {line}
          </span>
        </span>
      ))}
    </Comp>
  )
}
