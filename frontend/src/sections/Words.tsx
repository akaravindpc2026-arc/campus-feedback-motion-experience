import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Async } from '../components/Section'
import Pill from '../components/Pill'
import Lines from '../motion/Lines'
import { useApi } from '../lib/useApi'
import type { KeywordsPayload, Term } from '../lib/api'
import { SENTIMENT_COLOR } from '../lib/colors'
import { prefersReducedMotion } from '../lib/device'

type Tab = 'negative' | 'positive' | 'neutral'
const TAB_COLOR: Record<Tab, string> = {
  negative: SENTIMENT_COLOR.Negative,
  positive: SENTIMENT_COLOR.Positive,
  neutral: SENTIMENT_COLOR.Neutral,
}
const TAB_NOTE: Record<Tab, string> = {
  negative: 'Phrases students use when they are critical.',
  positive: 'Phrases students use when they are happy.',
  neutral: 'Phrases attached to neutral-labelled opinions.',
}

function WordList({ terms, tab }: { terms: Term[]; tab: Tab }) {
  const list = useRef<HTMLUListElement>(null)

  // Scroll-driven highlight: the item crossing the middle of the viewport lights up.
  useLayoutEffect(() => {
    const el = list.current
    if (!el) return
    const items = Array.from(el.querySelectorAll<HTMLElement>('.word-item'))
    if (prefersReducedMotion()) {
      items.forEach((i) => i.classList.add('is-active'))
      return
    }
    const ctx = gsap.context(() => {
      items.forEach((item) => {
        ScrollTrigger.create({
          trigger: item,
          start: 'top 62%',
          end: 'bottom 38%',
          onToggle: (self) => item.classList.toggle('is-active', self.isActive),
        })
      })
    }, el)
    ScrollTrigger.refresh()
    return () => ctx.revert()
  }, [terms, tab])

  const max = Math.max(...terms.map((t) => t.count), 1)
  return (
    <ul ref={list} className="space-y-1 sm:space-y-2">
      {terms.map((t) => (
        <li
          key={t.term}
          className="word-item group flex items-baseline gap-4 py-1 sm:py-2"
          onPointerEnter={(e) => e.currentTarget.classList.add('is-active')}
          data-cursor
        >
          <span className="display text-[clamp(2.2rem,6.5vw,6rem)]" style={{ lineHeight: 1 }}>
            {t.term}
          </span>
          <span className="flex items-center gap-3 text-sm tabular-nums text-graphite">
            <span className="hidden h-[3px] rounded-full sm:block" style={{ width: `${(t.count / max) * 90 + 10}px`, background: TAB_COLOR[tab] }} />
            ×{t.count}
          </span>
        </li>
      ))}
    </ul>
  )
}

export default function Words() {
  const state = useApi<KeywordsPayload>('/api/keywords')
  const [tab, setTab] = useState<Tab>('negative')

  return (
    <section id="words" className="relative z-10 bg-paper py-28 sm:py-40">
      <div className="wrap grid gap-12 lg:grid-cols-[minmax(0,360px)_1fr] lg:gap-20">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <p className="eyebrow mb-5">05 · Words</p>
          <Lines
            as="h2"
            className="display text-[clamp(2.4rem,6vw,5.6rem)]"
            lines={['What keeps', <span key="c">coming <span className="italic">up</span>.</span>]}
          />
          <div className="mt-8">
            <Pill<Tab>
              group="words"
              value={tab}
              onChange={setTab}
              items={[
                { value: 'negative', label: 'Complaints', color: TAB_COLOR.negative },
                { value: 'positive', label: 'Praise', color: TAB_COLOR.positive },
                { value: 'neutral', label: 'Neutral', color: TAB_COLOR.neutral },
              ]}
            />
          </div>
          <p className="mt-6 max-w-xs text-[14px] leading-relaxed text-graphite">
            {TAB_NOTE[tab]} Counted from the dataset's annotated opinion terms, so every count is a real number of mentions.
          </p>
        </div>
        <Async state={state} minH={500}>{(k) => <WordList key={tab} terms={k[tab]} tab={tab} />}</Async>
      </div>
    </section>
  )
}
