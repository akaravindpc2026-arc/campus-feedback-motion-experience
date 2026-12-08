import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'

/** Intro curtain: counts up, then wipes away once the 3D cards' data is ready. */
export default function Loader({ ready }: { ready: boolean }) {
  const root = useRef<HTMLDivElement>(null)
  const num = useRef<HTMLSpanElement>(null)
  const [gone, setGone] = useState(false)
  const prog = useRef({ v: 0 })
  const minTime = useRef(false)

  useEffect(() => {
    const t = window.setTimeout(() => (minTime.current = true), 1100)
    const tw = gsap.to(prog.current, {
      v: 90, duration: 2.4, ease: 'power2.out',
      onUpdate: () => { if (num.current) num.current.textContent = String(Math.round(prog.current.v)) },
    })
    return () => { window.clearTimeout(t); tw.kill() }
  }, [])

  useEffect(() => {
    if (!ready || !root.current) return
    const wait = minTime.current ? 0 : 0.9
    const tl = gsap.timeline({ delay: wait, onComplete: () => setGone(true) })
    tl.to(prog.current, {
      v: 100, duration: 0.4, ease: 'power2.out',
      onUpdate: () => { if (num.current) num.current.textContent = String(Math.round(prog.current.v)) },
    })
      .to(root.current, { yPercent: -100, duration: 1.1, ease: 'expo.inOut' }, '+=0.1')
    return () => { tl.kill() }
  }, [ready])

  if (gone) return null
  return (
    <div ref={root} className="fixed inset-0 z-[100] flex flex-col justify-between bg-ink p-6 text-paper sm:p-10" role="status" aria-label="Loading">
      <div className="flex items-center gap-3 text-sm font-medium tracking-wide">
        <span className="inline-flex gap-1">
          <i className="h-2.5 w-2.5 rounded-full bg-neg" />
          <i className="h-2.5 w-2.5 rounded-full bg-pos" />
          <i className="h-2.5 w-2.5 rounded-full bg-neu" />
        </span>
        Campus Feedback Intelligence
      </div>
      <div className="font-display text-[clamp(5rem,22vw,18rem)] font-semibold leading-[0.8] tracking-tightest">
        <span ref={num}>0</span>
        <span className="text-paper/40">%</span>
      </div>
    </div>
  )
}
