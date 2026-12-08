import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lines from '../motion/Lines'
import CountUp from '../motion/CountUp'
import { useApi } from '../lib/useApi'
import type { Overview } from '../lib/api'
import { prefersReducedMotion } from '../lib/device'

export default function Hero({ ready }: { ready: boolean }) {
  const root = useRef<HTMLElement>(null)
  const left = useRef<HTMLDivElement>(null)
  const right = useRef<HTMLDivElement>(null)
  const overview = useApi<Overview>('/api/overview')

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress
          gsap.set(left.current, { yPercent: -35 * p, opacity: 1 - p * 1.3 })
          gsap.set(right.current, { yPercent: -18 * p, opacity: 1 - p * 1.3 })
        },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section id="top" ref={root} className="relative flex min-h-[100svh] flex-col justify-between pb-8 pt-28 sm:pt-32">
      <div className="wrap relative flex flex-1 flex-col justify-between">
        <div ref={left} className="max-w-[92vw]">
          <Lines
            as="h1"
            trigger="load"
            when={ready}
            delay={0.15}
            className="display text-[clamp(2.7rem,8.4vw,8.8rem)]"
            lines={['Feedback,', 'already written.']}
          />
        </div>

        <div ref={right} className="mt-10 self-end text-right">
          <Lines
            trigger="load"
            when={ready}
            delay={0.45}
            className="display text-[clamp(2.7rem,8.4vw,8.8rem)]"
            lines={['Now make it', <span key="l">(<span className="italic">legible</span>)</span>]}
          />
        </div>

        <div className="mt-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <p className="max-w-[300px] text-[13px] leading-relaxed text-graphite sm:text-sm">
            Real student reviews, read by a trained sentiment model. Every card you see is an anonymised review from a public
            research dataset, nothing simulated.
            {overview.status === 'ok' && (
              <span className="mt-3 block font-medium text-ink">
                <CountUp value={overview.data.total_reviews} /> reviews ·{' '}
                <CountUp value={overview.data.total_aspect_annotations} /> opinions
              </span>
            )}
          </p>
          <div className="hidden items-center gap-3 text-[11.5px] font-medium uppercase tracking-[0.16em] text-graphite sm:flex">
            Scroll
            <span className="relative block h-12 w-px overflow-hidden bg-ink/15">
              <span className="cue-line absolute inset-0 bg-ink" />
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
