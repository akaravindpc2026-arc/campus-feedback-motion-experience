import { motion } from 'framer-motion'

/** Segmented pill control with a spring-animated active background (shared layoutId per group). */
export default function Pill<T extends string>({
  items,
  value,
  onChange,
  group,
  dark = false,
}: {
  items: { value: T; label: string; color?: string }[]
  value: T
  onChange: (v: T) => void
  group: string
  dark?: boolean
}) {
  return (
    <div className={`inline-flex flex-wrap gap-1 rounded-full p-1 ${dark ? 'bg-white/10' : 'bg-ink/[0.06]'}`} role="tablist">
      {items.map((it) => {
        const active = it.value === value
        return (
          <button
            key={it.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(it.value)}
            className={`relative rounded-full px-4 py-2 text-[13px] font-medium transition-colors sm:text-[14px] ${
              active ? (dark ? 'text-ink' : 'text-paper') : dark ? 'text-paper/70 hover:text-paper' : 'text-graphite hover:text-ink'
            }`}
          >
            {active && (
              <motion.span
                layoutId={`pill-${group}`}
                className={`absolute inset-0 rounded-full ${dark ? 'bg-paper' : 'bg-ink'}`}
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              />
            )}
            <span className="relative inline-flex items-center gap-2">
              {it.color && <i className="h-2 w-2 rounded-full" style={{ background: it.color }} />}
              {it.label}
            </span>
          </button>
        )
      })}
    </div>
  )
}
