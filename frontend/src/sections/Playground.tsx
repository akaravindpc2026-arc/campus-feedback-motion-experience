import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Magnetic from '../motion/Magnetic'
import CountUp from '../motion/CountUp'
import Lines from '../motion/Lines'
import { SectionHead } from '../components/Section'
import { predict, type PredictResponse } from '../lib/api'
import { SENTIMENT_COLOR, type Label } from '../lib/colors'
import { fmtPct } from '../lib/format'

const EXAMPLES = [
  'The lectures were engaging and the professor was always available.',
  'The course materials are useful but the assessment instructions are unclear.',
  'Too much homework and the exams were brutal.',
  'It was fine, nothing special.',
]
const ORDER: Label[] = ['Positive', 'Neutral', 'Negative']

export default function Playground() {
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<{ r: PredictResponse; at: number } | null>(null)
  const [error, setError] = useState<string | null>(null)

  const run = async (value = text) => {
    const v = value.trim()
    if (!v) {
      setError('Write or pick a comment first.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      const r = await predict(v)
      setResult({ r, at: Date.now() })
    } catch (e) {
      setResult(null)
      setError(
        e instanceof TypeError
          ? "Couldn't reach the API. Is the backend running on port 8000?"
          : `The API rejected that: ${e instanceof Error ? e.message : 'unknown error'}`,
      )
    } finally {
      setBusy(false)
    }
  }

  const r = result?.r
  const lowConf = r ? r.confidence < 0.55 || r.label === 'Neutral' : false

  return (
    <section id="playground" className="relative z-10 bg-paper py-28 sm:py-40">
      <div className="wrap">
        <SectionHead eyebrow="06 · Playground">
          <Lines
            as="h2"
            className="display text-[clamp(2.4rem,7vw,7rem)]"
            lines={['Try it on', <span key="y">your <span className="italic">own</span> words.</span>]}
          />
        </SectionHead>

        <div className="grid gap-5 lg:grid-cols-2">
          <div className="flex flex-col rounded-[2rem] border border-line bg-[#FCFCFA] p-6 sm:p-8">
            <label htmlFor="comment" className="eyebrow mb-4">Student comment</label>
            <textarea
              id="comment"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => (e.ctrlKey || e.metaKey) && e.key === 'Enter' && run()}
              maxLength={2000}
              rows={6}
              placeholder="e.g. The professor explains clearly, but the exams are far too long."
              className="min-h-[160px] w-full flex-1 resize-none bg-transparent font-display text-2xl font-medium leading-snug tracking-tight placeholder:text-ink/25 sm:text-[1.7rem]"
            />
            <div className="mt-5 flex flex-wrap gap-2">
              {EXAMPLES.map((ex) => (
                <button
                  key={ex}
                  onClick={() => { setText(ex); run(ex) }}
                  className="rounded-full bg-ink/[0.06] px-3.5 py-2 text-left text-[12.5px] font-medium transition-colors hover:bg-ink hover:text-paper"
                >
                  {ex.length > 44 ? ex.slice(0, 42) + '…' : ex}
                </button>
              ))}
            </div>
            <div className="mt-7 flex items-center justify-between gap-4">
              <span className="text-xs text-graphite">{text.length}/2000 · Ctrl+Enter</span>
              <Magnetic strength={0.3}>
                <button
                  onClick={() => run()}
                  disabled={busy}
                  className="rounded-full bg-ink px-7 py-4 text-[15px] font-medium text-paper transition-transform duration-300 hover:scale-[1.05] disabled:opacity-60"
                >
                  {busy ? 'Reading…' : 'Analyse feedback →'}
                </button>
              </Magnetic>
            </div>
            <AnimatePresence>
              {error && (
                <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4 text-sm font-medium text-neg" role="alert">
                  {error}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          <div className="relative min-h-[380px] overflow-hidden rounded-[2rem] bg-night p-6 text-paper sm:p-8">
            <div className="eyebrow !text-paper/50">Model output · live from the API</div>
            <AnimatePresence mode="wait">
              {!r ? (
                <motion.p key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-10 max-w-sm font-display text-3xl font-medium leading-tight tracking-tight text-paper/40">
                  Nothing analysed yet. The probabilities will appear here, straight from the trained model.
                </motion.p>
              ) : (
                <motion.div key={result!.at} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
                  <div className="mt-6 flex items-end justify-between gap-4">
                    <div className="display text-[clamp(3rem,8vw,6rem)]" style={{ color: SENTIMENT_COLOR[r.label] }}>
                      {r.label}
                    </div>
                    <div className="pb-2 text-right">
                      <div className="font-display text-3xl font-semibold tracking-tight">
                        <CountUp value={r.confidence * 100} decimals={1} suffix="%" active duration={1.1} />
                      </div>
                      <div className="eyebrow !text-paper/50">confidence</div>
                    </div>
                  </div>

                  <div className="mt-8 space-y-4">
                    {ORDER.map((l, i) => (
                      <div key={l}>
                        <div className="mb-1.5 flex justify-between text-sm">
                          <span className="flex items-center gap-2 font-medium">
                            <i className="h-2 w-2 rounded-full" style={{ background: SENTIMENT_COLOR[l] }} />
                            {l}
                          </span>
                          <span className="tabular-nums text-paper/70">{fmtPct(r.probabilities[l])}</span>
                        </div>
                        <div className="h-[6px] overflow-hidden rounded-full bg-white/10">
                          <motion.div
                            className="h-full origin-left rounded-full"
                            style={{ width: `${r.probabilities[l] * 100}%`, background: SENTIMENT_COLOR[l] }}
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{ duration: 1, delay: 0.15 + i * 0.1, ease: [0.16, 1, 0.3, 1] }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {r.class_metrics && (
                    <p className="mt-8 text-[13.5px] leading-relaxed text-paper/65">
                      On held-out reviews, when the model said <b className="text-paper">{r.label}</b> it was right{' '}
                      {fmtPct(r.class_metrics.precision, 0)} of the time and found {fmtPct(r.class_metrics.recall, 0)} of all true{' '}
                      {r.label} reviews (n = {r.class_metrics.support}).
                    </p>
                  )}
                  {lowConf && (
                    <p className="mt-3 text-[13.5px] leading-relaxed text-neu">
                      {r.label === 'Neutral'
                        ? 'Neutral is the model’s weakest class, so treat this label with extra caution.'
                        : 'Confidence is low; this comment may mix praise and criticism.'}
                    </p>
                  )}
                  <p className="mt-3 text-xs text-paper/40">{r.disclaimer}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}
