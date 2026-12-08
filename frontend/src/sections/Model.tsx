import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { motion } from 'framer-motion'
import { Async } from '../components/Section'
import Lines from '../motion/Lines'
import CountUp from '../motion/CountUp'
import { useApi } from '../lib/useApi'
import type { ModelCard } from '../lib/api'
import { LABELS, SENTIMENT_COLOR, type Label } from '../lib/colors'
import { fmtInt, fmtPct } from '../lib/format'
import { prefersReducedMotion } from '../lib/device'

function Matrix({ m, labels }: { m: number[][]; labels: Label[] }) {
  return (
    <div>
      <div className="grid grid-cols-[auto_repeat(3,1fr)] gap-1.5 text-center sm:gap-2">
        <div />
        {labels.map((l) => (
          <div key={l} className="pb-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-paper/50 sm:text-xs">
            <span className="hidden sm:inline">pred </span>{l.slice(0, 3)}
          </div>
        ))}
        {m.map((row, i) => {
          const total = row.reduce((a, b) => a + b, 0) || 1
          return (
            <div key={i} className="contents">
              <div className="flex items-center pr-2 text-left text-[10.5px] font-semibold uppercase tracking-[0.12em] text-paper/50 sm:text-xs">
                <span className="hidden sm:inline">true </span>{labels[i].slice(0, 3)}
              </div>
              {row.map((v, j) => {
                const share = v / total
                const diag = i === j
                return (
                  <motion.div
                    key={j}
                    className="grid aspect-square place-items-center rounded-xl sm:rounded-2xl"
                    style={{ background: diag ? SENTIMENT_COLOR[labels[i]] : `rgba(244,244,242,${0.04 + share * 0.5})`, color: diag ? '#111110' : '#F4F4F2' }}
                    initial={{ opacity: 0, scale: 0.8 }}
                    whileInView={{ opacity: diag ? 0.35 + share * 0.65 : 1, scale: 1 }}
                    viewport={{ once: true, margin: '-10%' }}
                    transition={{ duration: 0.7, delay: (i * 3 + j) * 0.06, ease: [0.16, 1, 0.3, 1] }}
                    title={`True ${labels[i]}, predicted ${labels[j]}: ${v} (${fmtPct(share)} of true ${labels[i]})`}
                  >
                    <div>
                      <div className="font-display text-xl font-semibold tracking-tight sm:text-3xl"><CountUp value={v} duration={1.4} /></div>
                      <div className="text-[10px] opacity-70 sm:text-xs">{fmtPct(share, 0)}</div>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          )
        })}
      </div>
      <p className="mt-4 text-xs text-paper/45">Rows = true label, columns = model prediction. Percentages are per true class.</p>
    </div>
  )
}

function Metric({ label, value, decimals = 1, suffix = '' }: { label: string; value: number; decimals?: number; suffix?: string }) {
  return (
    <div className="border-t border-white/15 pt-4">
      <div className="font-display text-4xl font-semibold tracking-tightest sm:text-5xl">
        <CountUp value={value} decimals={decimals} suffix={suffix} />
      </div>
      <div className="eyebrow mt-2 !text-paper/50">{label}</div>
    </div>
  )
}

export default function Model() {
  const state = useApi<ModelCard>('/api/model')
  const panel = useRef<HTMLElement>(null)

  // Section transition: the dark panel scales up and its corners relax as it rises over the page.
  useLayoutEffect(() => {
    if (prefersReducedMotion() || !panel.current) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        panel.current,
        { scale: 0.9, borderRadius: '4rem' },
        {
          scale: 1, borderRadius: '2rem', ease: 'none', transformOrigin: '50% 0%',
          scrollTrigger: { trigger: panel.current, start: 'top 100%', end: 'top 25%', scrub: true },
        },
      )
    }, panel)
    return () => ctx.revert()
  }, [])

  return (
    <section id="model" ref={panel} className="relative z-20 mx-2 rounded-[2rem] bg-night py-24 text-paper sm:mx-4 sm:py-36">
      <div className="wrap">
        <p className="eyebrow mb-5 !text-paper/50">07 · Model performance</p>
        <Lines
          as="h2"
          className="display mb-14 text-[clamp(2.4rem,7vw,7rem)]"
          lines={['Honest numbers,', <span key="n">not <span className="italic">flattering</span> ones.</span>]}
        />

        <Async state={state} minH={420}>
          {(m) => {
            const rows = m.classification_report.filter((r) => (LABELS as string[]).includes(r.name))
            return (
              <>
                <div className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4">
                  <Metric label="Hold-out accuracy" value={m.accuracy * 100} suffix="%" />
                  <Metric label="Macro F1" value={m.macro_f1} decimals={3} />
                  <Metric label="Test reviews" value={m.test_rows} decimals={0} />
                  <Metric label="Vocabulary terms" value={m.vocabulary_size} decimals={0} />
                </div>

                <div className="mt-20 grid gap-16 lg:grid-cols-2 lg:gap-20">
                  <Matrix m={m.confusion_matrix} labels={m.labels} />

                  <div>
                    <div className="eyebrow mb-6 !text-paper/50">Per class: precision · recall · F1</div>
                    <div className="space-y-8">
                      {rows.map((r, i) => (
                        <div key={r.name}>
                          <div className="mb-3 flex items-baseline justify-between">
                            <span className="flex items-center gap-2.5 font-display text-2xl font-semibold tracking-tight">
                              <i className="h-2.5 w-2.5 rounded-full" style={{ background: SENTIMENT_COLOR[r.name as Label] }} />
                              {r.name}
                            </span>
                            <span className="text-xs text-paper/45">{fmtInt(r.support)} test reviews</span>
                          </div>
                          {(['precision', 'recall', 'f1-score'] as const).map((k, j) => (
                            <div key={k} className="mb-2 grid grid-cols-[64px_1fr_44px] items-center gap-3 text-xs text-paper/70">
                              <span>{k === 'f1-score' ? 'F1' : k}</span>
                              <div className="h-[5px] overflow-hidden rounded-full bg-white/10">
                                <motion.div
                                  className="h-full origin-left rounded-full"
                                  style={{ width: `${r[k] * 100}%`, background: SENTIMENT_COLOR[r.name as Label] }}
                                  initial={{ scaleX: 0 }}
                                  whileInView={{ scaleX: 1 }}
                                  viewport={{ once: true, margin: '-10%' }}
                                  transition={{ duration: 1.1, delay: 0.1 + i * 0.12 + j * 0.06, ease: [0.16, 1, 0.3, 1] }}
                                />
                              </div>
                              <span className="text-right tabular-nums">{r[k].toFixed(2)}</span>
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-20 grid gap-10 border-t border-white/15 pt-10 lg:grid-cols-2">
                  <div>
                    <div className="eyebrow mb-4 !text-paper/50">How it was built</div>
                    <p className="font-display text-xl font-medium leading-snug tracking-tight sm:text-2xl">{m.algorithm}</p>
                    <p className="mt-3 text-sm text-paper/55">
                      {m.evaluation} Trained on {fmtInt(m.train_rows)} reviews, evaluated on {fmtInt(m.test_rows)}.
                    </p>
                  </div>
                  <div>
                    <div className="eyebrow mb-4 !text-paper/50">Known limitations</div>
                    <ul className="space-y-3 text-[14.5px] leading-relaxed text-paper/75">
                      {m.limitations.map((l) => (
                        <li key={l} className="flex gap-3">
                          <i className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-neu" />
                          {l}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </>
            )
          }}
        </Async>
      </div>
    </section>
  )
}
