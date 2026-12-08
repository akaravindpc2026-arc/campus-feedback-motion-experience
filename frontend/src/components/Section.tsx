import type { ReactNode } from 'react'
import type { ApiState } from '../lib/useApi'

export function SectionHead({ eyebrow, children }: { eyebrow: string; children: ReactNode }) {
  return (
    <div className="mb-12 sm:mb-16">
      <p className="eyebrow mb-5">{eyebrow}</p>
      {children}
    </div>
  )
}

/** Renders loading / error states for an API-backed block. Never substitutes fake data. */
export function Async<T>({
  state,
  children,
  minH = 240,
}: {
  state: ApiState<T> & { retry: () => void }
  children: (data: T) => ReactNode
  minH?: number
}) {
  if (state.status === 'ok') return <>{children(state.data)}</>
  return (
    <div className="grid place-items-center rounded-3xl border border-dashed border-line text-center text-sm text-graphite" style={{ minHeight: minH }}>
      {state.status === 'loading' ? (
        <span className="inline-flex items-center gap-3">
          <i className="h-2 w-2 animate-pulse rounded-full bg-ink" /> Loading real data…
        </span>
      ) : (
        <span>
          Couldn't load this from the API ({state.error}).{' '}
          <button onClick={state.retry} className="font-medium text-ink underline underline-offset-4">
            Retry
          </button>
        </span>
      )}
    </div>
  )
}
