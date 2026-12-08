import { useEffect, useRef } from 'react'
import { animate, useInView } from 'framer-motion'
import { prefersReducedMotion } from '../lib/device'

export default function CountUp({
  value,
  decimals = 0,
  suffix = '',
  duration = 1.8,
  active,
  className,
}: {
  value: number
  decimals?: number
  suffix?: string
  duration?: number
  active?: boolean
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '-8% 0px' })
  const go = active ?? inView

  useEffect(() => {
    const el = ref.current
    if (!el || !go) return
    const fmt = (v: number) =>
      v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix
    if (prefersReducedMotion()) {
      el.textContent = fmt(value)
      return
    }
    const ctrl = animate(0, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        el.textContent = fmt(v)
      },
    })
    return () => ctrl.stop()
  }, [go, value, decimals, suffix, duration])

  return (
    <span ref={ref} className={className}>
      {(0).toFixed(decimals) + suffix}
    </span>
  )
}
