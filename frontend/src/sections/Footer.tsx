import { useApi } from '../lib/useApi'
import type { Overview } from '../lib/api'
import Lines from '../motion/Lines'

const FALLBACK = {
  name: 'EduRABSA ASTE',
  repository: 'https://huggingface.co/datasets/yhua219/EduRABSA_ASTE',
  paper: 'https://arxiv.org/abs/2508.17008',
  licence: 'CC BY-NC-SA 4.0',
  scope_note: 'Public tertiary-education reviews (course, teacher and university). Not feedback collected from one specific campus.',
}

export default function Footer() {
  const o = useApi<Overview>('/api/overview')
  const d = o.status === 'ok' ? o.data.dataset : FALLBACK

  return (
    <footer id="footer" className="relative z-10 overflow-hidden bg-paper pt-28 sm:pt-40">
      <div className="wrap">
        <div className="grid gap-10 border-b border-line pb-14 md:grid-cols-3">
          <div>
            <div className="eyebrow mb-3">Dataset</div>
            <p className="font-display text-2xl font-semibold tracking-tight">{d.name}</p>
            <p className="mt-2 text-sm text-graphite">Licence: {d.licence}</p>
            <div className="mt-4 flex gap-5 text-sm font-medium">
              <a className="underline underline-offset-4" href={d.repository} target="_blank" rel="noreferrer">Repository</a>
              <a className="underline underline-offset-4" href={d.paper} target="_blank" rel="noreferrer">Paper</a>
            </div>
          </div>
          <div className="md:col-span-2">
            <div className="eyebrow mb-3">Scope &amp; responsible use</div>
            <p className="max-w-2xl text-[15px] leading-relaxed text-graphite">
              {d.scope_note} Reviews are anonymised before display. Predictions are probabilistic, category grouping is rule-based,
              and none of this replaces reading the feedback itself. Don't upload identifiable student comments without
              institutional permission.
            </p>
          </div>
        </div>
      </div>
      <Lines
        className="display wrap select-none pb-4 pt-12 text-[clamp(2.6rem,11.2vw,12rem)] leading-[0.85]"
        lines={['Campus Feedback', 'Intelligence']}
        stagger={0.12}
      />
    </footer>
  )
}
