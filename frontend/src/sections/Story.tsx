import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Pill from '../components/Pill'
import CountUp from '../motion/CountUp'
import { useApi } from '../lib/useApi'
import type { Overview } from '../lib/api'
import { LABELS, SENTIMENT_COLOR, type Label } from '../lib/colors'
import { fmtPct } from '../lib/format'
import { sceneStore } from '../lib/store'

type Filter = 'All' | Label

/**
 * Pinned scroll story. Scroll progress scrubs `sceneStore.t` (0 scattered → 1 piles → 2 ring)
 * while two text panels cross-fade over the persistent 3D scene.
 */
export default function Story() {
  const root = useRef<HTMLElement>(null)
  const p1 = useRef<HTMLDivElement>(null)
  const p2 = useRef<HTMLDivElement>(null)
  const [counted, setCounted] = useState(false)
  const [filter, setFilter] = useState<Filter>('All')
  const overview = useApi<Overview>('/api/overview')

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.set([p1.current, p2.current], { autoAlpha: 0 })
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: '+=380%',
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          onUpdate: (self) => setCounted(self.progress > 0.2),
        },
      })
      tl.to(sceneStore, { story: 2, ease: 'none', duration: 1 }, 0)
        .fromTo(p1.current, { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 0.12, ease: 'power2.out' }, 0.16)
        .to(p1.current, { autoAlpha: 0, y: -50, duration: 0.1, ease: 'power2.in' }, 0.46)
        .fromTo(p2.current, { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 0.12, ease: 'power2.out' }, 0.68)
    }, root)
    return () => {
      ctx.revert()
      sceneStore.story = 0
      sceneStore.filter = 'All'
    }
  }, [])

  // After the pin ends, recede the ring behind the next section.
  useLayoutEffect(() => {
    const st = ScrollTrigger.create({
      trigger: '#sentiment',
      start: 'top 95%',
      end: 'top 25%',
      scrub: true,
      onUpdate: (self) => { sceneStore.recede = self.progress },
    })
    return () => st.kill()
  }, [])

  const onFilter = (v: Filter) => {
    setFilter(v)
    sceneStore.filter = v
  }

  const dist = overview.status === 'ok' ? overview.data.sentiment_distribution : null

  return (
    <section id="story" ref={root} className="relative h-[100svh] w-full overflow-hidden">
      {/* Panel 1: three moods */}
      <div ref={p1} className="absolute inset-0 flex flex-col justify-between pb-[9vh] pt-28 sm:pt-32">
        <div className="wrap">
          <p className="eyebrow mb-4">01 · Sort the noise</p>
          <h2 className="display max-w-[14ch] text-[clamp(2.3rem,6.4vw,6.4rem)]">
            Thousands of reviews. <span className="italic">Three</span> moods.
          </h2>
        </div>
        <div className="grid grid-cols-3 text-center">
          {LABELS.map((lab) => {
            const d = dist?.find((x) => x.label === lab)
            return (
              <div key={lab} className="px-1">
                <div className="mb-2 flex items-center justify-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] sm:text-xs">
                  <i className="h-2.5 w-2.5 rounded-full" style={{ background: SENTIMENT_COLOR[lab] }} />
                  {lab}
                </div>
                <div className="font-display text-[clamp(1.9rem,6vw,5.2rem)] font-semibold leading-none tracking-tightest">
                  {d ? <CountUp value={d.count} active={counted} /> : '—'}
                </div>
                <div className="mt-1.5 text-[12px] text-graphite sm:text-sm">{d ? `${fmtPct(d.share)} of reviews` : ''}</div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Panel 2: the ring + filter */}
      <div ref={p2} className="absolute inset-0 flex flex-col justify-between pb-[9vh] pt-28 sm:pt-32">
        <div className="wrap">
          <p className="eyebrow mb-4">02 · Read them in the round</p>
          <h2 className="display max-w-[12ch] text-[clamp(2.3rem,6.4vw,6.4rem)]">
            Every card is a <span className="italic">real</span> voice <span aria-hidden="true">→</span>
          </h2>
        </div>
        <div className="wrap flex flex-col items-center gap-4">
          <Pill<Filter>
            group="story-filter"
            value={filter}
            onChange={onFilter}
            items={[
              { value: 'All', label: 'All' },
              { value: 'Positive', label: 'Positive', color: SENTIMENT_COLOR.Positive },
              { value: 'Neutral', label: 'Neutral', color: SENTIMENT_COLOR.Neutral },
              { value: 'Negative', label: 'Negative', color: SENTIMENT_COLOR.Negative },
            ]}
          />
          <p className="max-w-md text-center text-[12.5px] text-graphite sm:text-sm">
            Colour is the dataset's own label for each review, not a model guess. Names, links and contact details are redacted.
          </p>
        </div>
      </div>
    </section>
  )
}
