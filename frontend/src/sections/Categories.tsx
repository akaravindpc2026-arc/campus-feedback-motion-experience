import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Async, SectionHead } from '../components/Section'
import Lines from '../motion/Lines'
import CountUp from '../motion/CountUp'
import TiltCard from '../motion/TiltCard'
import { getLenis } from '../motion/lenisRef'
import { useApi } from '../lib/useApi'
import type { CategoriesPayload, CategoryItem, Term } from '../lib/api'
import { SENTIMENT_COLOR } from '../lib/colors'
import { fmtInt, fmtPct } from '../lib/format'

function StackBar({ c }: { c: CategoryItem }) {
  const seg = [
    { k: 'positive', v: c.positive, color: SENTIMENT_COLOR.Positive },
    { k: 'neutral', v: c.neutral, color: SENTIMENT_COLOR.Neutral },
    { k: 'negative', v: c.negative, color: SENTIMENT_COLOR.Negative },
  ]
  return (
    <div className="flex h-2.5 gap-[3px] overflow-hidden rounded-full">
      {seg.map((s, i) => (
        <motion.div
          key={s.k}
          className="h-full origin-left rounded-full"
          style={{ width: `${(s.v / c.mentions) * 100}%`, background: s.color }}
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.1, delay: 0.15 + i * 0.1, ease: [0.16, 1, 0.3, 1] }}
        />
      ))}
    </div>
  )
}

function TermList({ title, terms, color }: { title: string; terms: Term[]; color: string }) {
  return (
    <div>
      <div className="eyebrow mb-3 flex items-center gap-2">
        <i className="h-2 w-2 rounded-full" style={{ background: color }} />
        {title}
      </div>
      <ul className="space-y-1.5">
        {terms.length === 0 && <li className="text-sm text-graphite">Not enough data</li>}
        {terms.map((t) => (
          <li key={t.term} className="flex items-baseline justify-between gap-4 border-b border-line/70 pb-1.5 text-[15px]">
            <span className="font-medium">{t.term}</span>
            <span className="text-sm tabular-nums text-graphite">{t.count}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Detail({ c, onClose }: { c: CategoryItem; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    getLenis()?.stop()
    document.documentElement.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      getLenis()?.start()
      document.documentElement.style.overflow = ''
    }
  }, [onClose])

  return (
    <motion.div
      className="fixed inset-0 z-[70] grid place-items-end bg-ink/50 backdrop-blur-sm sm:place-items-center sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-label={c.category}
        className="max-h-[92svh] w-full max-w-3xl overflow-y-auto rounded-t-[2rem] bg-paper p-7 sm:rounded-[2rem] sm:p-10"
        initial={{ y: 80, scale: 0.96, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        exit={{ y: 60, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-6 flex items-start justify-between gap-6">
          <div>
            <p className="eyebrow mb-2">{fmtInt(c.mentions)} opinions</p>
            <h3 className="display text-4xl sm:text-5xl">{c.category}</h3>
          </div>
          <button onClick={onClose} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink text-paper" aria-label="Close">
            ✕
          </button>
        </div>
        <StackBar c={c} />
        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-graphite">
          <span>Positive {fmtPct(c.positive_share)}</span>
          <span>Negative {fmtPct(c.negative_share)}</span>
        </div>
        <div className="mt-8 grid gap-8 sm:grid-cols-3">
          <TermList title="Most discussed" terms={c.top_aspects} color="#111110" />
          <TermList title="Common complaints" terms={c.top_negative_opinions} color={SENTIMENT_COLOR.Negative} />
          <TermList title="Common praise" terms={c.top_positive_opinions} color={SENTIMENT_COLOR.Positive} />
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function Categories() {
  const state = useApi<CategoriesPayload>('/api/categories')
  const [open, setOpen] = useState<CategoryItem | null>(null)

  return (
    <section id="categories" className="relative z-10 bg-paper py-28 sm:py-40">
      <div className="wrap">
        <SectionHead eyebrow="04 · Categories">
          <Lines
            as="h2"
            className="display text-[clamp(2.4rem,7vw,7rem)]"
            lines={['Where it', <span key="g">goes <span className="italic">right</span>,</span>, 'and where it hurts.']}
          />
        </SectionHead>

        <Async state={state} minH={420}>
          {(p) => {
            const worst = [...p.categories].sort((a, b) => b.negative_share - a.negative_share)[0]
            return (
              <>
                <p className="mb-10 max-w-2xl text-[15px] leading-relaxed text-graphite">
                  Opinions grouped by what they are about. <b className="text-ink">{worst.category}</b> draws the highest share of
                  criticism ({fmtPct(worst.negative_share, 0)} of its opinions). Tap any card for the actual terms behind it.
                </p>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {p.categories.map((c, i) => (
                    <motion.div
                      key={c.category}
                      initial={{ opacity: 0, y: 50 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: '-8%' }}
                      transition={{ duration: 0.9, delay: (i % 4) * 0.08, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <TiltCard
                        onClick={() => setOpen(c)}
                        className="flex h-full min-h-[270px] flex-col justify-between rounded-[1.75rem] border border-line bg-[#FCFCFA] p-6 shadow-[0_1px_0_rgba(17,17,16,0.03)]"
                      >
                        <div>
                          <div className="eyebrow mb-3">{String(i + 1).padStart(2, '0')}</div>
                          <h3 className="font-display text-[1.65rem] font-semibold leading-[1.02] tracking-tightest">{c.category}</h3>
                        </div>
                        <div>
                          <div className="mb-1 font-display text-5xl font-semibold tracking-tightest">
                            <CountUp value={c.mentions} />
                          </div>
                          <div className="mb-4 text-[13px] text-graphite">
                            opinions ·{' '}
                            <span className="font-medium" style={{ color: SENTIMENT_COLOR.Negative }}>
                              {fmtPct(c.negative_share, 0)} negative
                            </span>
                          </div>
                          <StackBar c={c} />
                          <div className="mt-4 flex flex-wrap gap-1.5">
                            {c.top_aspects.slice(0, 3).map((t) => (
                              <span key={t.term} className="rounded-full bg-ink/[0.06] px-3 py-1 text-[12px] font-medium">
                                {t.term}
                              </span>
                            ))}
                          </div>
                        </div>
                      </TiltCard>
                    </motion.div>
                  ))}
                  <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-8%' }}
                    transition={{ duration: 0.9, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="flex min-h-[270px] flex-col justify-between rounded-[1.75rem] bg-ink p-6 text-paper"
                  >
                    <div className="eyebrow !text-paper/50">How this works</div>
                    <div>
                      <div className="font-display text-5xl font-semibold tracking-tightest">
                        <CountUp value={p.coverage * 100} decimals={0} suffix="%" />
                      </div>
                      <p className="mt-3 text-[13px] leading-relaxed text-paper/70">
                        of {fmtInt(p.specified_annotations)} aspect opinions fit these categories. Grouping is rule-based
                        (keyword lists), not a trained model; the rest stay uncategorised.
                      </p>
                    </div>
                  </motion.div>
                </div>
                <AnimatePresence>{open && <Detail c={open} onClose={() => setOpen(null)} />}</AnimatePresence>
              </>
            )
          }}
        </Async>
      </div>
    </section>
  )
}
