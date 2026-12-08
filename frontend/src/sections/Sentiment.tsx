import { motion } from 'framer-motion'
import { Async, SectionHead } from '../components/Section'
import Lines from '../motion/Lines'
import CountUp from '../motion/CountUp'
import { useApi } from '../lib/useApi'
import type { Overview } from '../lib/api'
import { SENTIMENT_COLOR, type Label } from '../lib/colors'
import { fmtInt, fmtPct } from '../lib/format'

const R = 140
const C = 2 * Math.PI * R
const ORDER: Label[] = ['Positive', 'Neutral', 'Negative']

export default function Sentiment() {
  const state = useApi<Overview>('/api/overview')

  return (
    <section id="sentiment" className="relative z-10 bg-paper py-28 sm:py-40">
      <div className="wrap">
        <SectionHead eyebrow="03 · Sentiment">
          <Lines
            as="h2"
            className="display text-[clamp(2.4rem,7vw,7rem)]"
            lines={['How students', <span key="f">actually <span className="italic">feel</span>.</span>]}
          />
        </SectionHead>

        <Async state={state} minH={420}>
          {(o) => {
            const dist = ORDER.map((l) => o.sentiment_distribution.find((d) => d.label === l)!).filter(Boolean)
            const pos = dist.find((d) => d.label === 'Positive')!
            const neg = dist.find((d) => d.label === 'Negative')!
            let cum = 0
            const segs = dist.map((d) => {
              const len = Math.max(d.share * C - 4, 0)
              const seg = { ...d, len, off: -cum * C }
              cum += d.share
              return seg
            })
            const aspectTotal = o.aspect_annotation_sentiment.reduce((a, b) => a + b.count, 0)

            return (
              <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,420px)_1fr] lg:gap-24">
                <div className="relative mx-auto aspect-square w-full max-w-[420px]">
                  <svg viewBox="0 0 360 360" className="h-full w-full -rotate-90" role="img" aria-label="Sentiment distribution donut">
                    <circle cx="180" cy="180" r={R} fill="none" stroke="#E7E7E1" strokeWidth="34" />
                    {segs.map((s, i) => (
                      <motion.circle
                        key={s.label}
                        cx="180"
                        cy="180"
                        r={R}
                        fill="none"
                        stroke={SENTIMENT_COLOR[s.label]}
                        strokeWidth="34"
                        strokeDashoffset={s.off}
                        initial={{ strokeDasharray: `0 ${C}` }}
                        whileInView={{ strokeDasharray: `${s.len} ${C}` }}
                        viewport={{ once: true, margin: '-15%' }}
                        transition={{ duration: 1.4, delay: 0.15 + i * 0.18, ease: [0.16, 1, 0.3, 1] }}
                      />
                    ))}
                  </svg>
                  <div className="absolute inset-0 grid place-items-center text-center">
                    <div>
                      <div className="font-display text-5xl font-semibold tracking-tightest sm:text-6xl">
                        <CountUp value={o.total_reviews} />
                      </div>
                      <div className="eyebrow mt-2">student reviews</div>
                    </div>
                  </div>
                </div>

                <div>
                  <ul className="divide-y divide-line border-y border-line">
                    {dist.map((d, i) => (
                      <li key={d.label} className="py-6">
                        <div className="mb-3 flex items-baseline justify-between gap-4">
                          <span className="flex items-center gap-3 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                            <i className="h-3 w-3 rounded-full" style={{ background: SENTIMENT_COLOR[d.label] }} />
                            {d.label}
                          </span>
                          <span className="text-right">
                            <span className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                              <CountUp value={d.share * 100} decimals={1} suffix="%" />
                            </span>
                            <span className="ml-3 text-sm text-graphite">{fmtInt(d.count)}</span>
                          </span>
                        </div>
                        <div className="h-[6px] overflow-hidden rounded-full bg-ink/[0.07]">
                          <motion.div
                            className="h-full origin-left rounded-full"
                            style={{ background: SENTIMENT_COLOR[d.label], width: `${d.share * 100}%` }}
                            initial={{ scaleX: 0 }}
                            whileInView={{ scaleX: 1 }}
                            viewport={{ once: true, margin: '-10%' }}
                            transition={{ duration: 1.3, delay: 0.1 + i * 0.12, ease: [0.16, 1, 0.3, 1] }}
                          />
                        </div>
                      </li>
                    ))}
                  </ul>

                  <p className="mt-8 max-w-xl text-[15px] leading-relaxed text-graphite">
                    Positive reviews outnumber negative ones <b className="text-ink">{(pos.count / neg.count).toFixed(1)} to 1</b>. The
                    Neutral class is small ({fmtPct(dist.find((d) => d.label === 'Neutral')!.share)}), which is also why it is the hardest for the model.
                  </p>

                  <div className="mt-10">
                    <div className="eyebrow mb-3">Opinion level · {fmtInt(aspectTotal)} annotated aspect opinions</div>
                    <div className="flex h-3 overflow-hidden rounded-full">
                      {ORDER.map((l, i) => {
                        const c = o.aspect_annotation_sentiment.find((a) => a.label === l)?.count ?? 0
                        return (
                          <motion.div
                            key={l}
                            title={`${l}: ${fmtInt(c)}`}
                            className="h-full origin-left"
                            style={{ width: `${(c / aspectTotal) * 100}%`, background: SENTIMENT_COLOR[l] }}
                            initial={{ scaleX: 0 }}
                            whileInView={{ scaleX: 1 }}
                            viewport={{ once: true }}
                            transition={{ duration: 1.2, delay: 0.2 + i * 0.1, ease: [0.16, 1, 0.3, 1] }}
                          />
                        )
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )
          }}
        </Async>
      </div>
    </section>
  )
}
