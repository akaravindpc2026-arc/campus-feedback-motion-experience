import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Magnetic from '../motion/Magnetic'
import { scrollToId } from '../motion/lenisRef'

const LINKS = [
  { id: 'story', label: 'Story' },
  { id: 'sentiment', label: 'Sentiment' },
  { id: 'categories', label: 'Categories' },
  { id: 'words', label: 'Words' },
  { id: 'model', label: 'Model' },
]

export default function Nav({ visibleAfter }: { visibleAfter: boolean }) {
  const [hidden, setHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')

  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 40)
      if (Math.abs(y - last) > 8) {
        setHidden(y > last && y > 200)
        last = y
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const triggers = [...LINKS.map((l) => l.id), 'playground'].map((id) =>
      ScrollTrigger.create({
        trigger: `#${id}`,
        start: 'top 55%',
        end: 'bottom 55%',
        onToggle: (self) => {
          if (self.isActive) setActive(id)
          else setActive((cur) => (cur === id ? '' : cur))
        },
      }),
    )
    return () => triggers.forEach((t) => t.kill())
  }, [])

  const go = (id: string) => {
    setOpen(false)
    window.setTimeout(() => scrollToId(id), open ? 350 : 0)
  }

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: hidden && !open ? -90 : 0, opacity: visibleAfter ? 1 : 0 }}
        transition={{ type: 'spring', stiffness: 220, damping: 28 }}
        className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-5"
      >
        <div
          className={`mx-auto flex max-w-[1500px] items-center justify-between rounded-full px-4 py-2.5 transition-all duration-500 sm:px-6 ${
            scrolled || open ? 'bg-paper/80 shadow-[0_1px_0_rgba(17,17,16,0.06)] backdrop-blur-xl' : 'bg-transparent'
          }`}
        >
          <button onClick={() => go('top')} className="group flex items-center gap-2.5 text-left" aria-label="Back to top">
            <span className="inline-flex gap-[3px]">
              <i className="h-2.5 w-2.5 rounded-full bg-neg transition-transform duration-300 group-hover:-translate-y-0.5" />
              <i className="h-2.5 w-2.5 rounded-full bg-pos transition-transform delay-75 duration-300 group-hover:-translate-y-0.5" />
              <i className="h-2.5 w-2.5 rounded-full bg-neu transition-transform delay-150 duration-300 group-hover:-translate-y-0.5" />
            </span>
            <span className="font-display text-[15px] font-semibold tracking-tight">
              <span className="hidden sm:inline">Campus Feedback Intelligence</span>
              <span className="sm:hidden">CFI</span>
            </span>
          </button>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Sections">
            {LINKS.map((l) => (
              <button
                key={l.id}
                onClick={() => go(l.id)}
                className="relative rounded-full px-4 py-2 text-[14px] font-medium text-graphite transition-colors hover:text-ink"
              >
                {active === l.id && (
                  <motion.span layoutId="nav-active" className="absolute inset-0 rounded-full bg-ink/[0.06]" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />
                )}
                <span className={`relative ${active === l.id ? 'text-ink' : ''}`}>{l.label}</span>
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Magnetic strength={0.3}>
              <button
                onClick={() => go('playground')}
                className="rounded-full bg-ink px-5 py-2.5 text-[14px] font-medium text-paper transition-transform duration-300 hover:scale-[1.04]"
              >
                Try the model <span aria-hidden="true">→</span>
              </button>
            </Magnetic>
            <button
              onClick={() => setOpen((o) => !o)}
              className="relative ml-1 grid h-10 w-10 place-items-center rounded-full md:hidden"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
            >
              <span className={`absolute h-[2px] w-5 bg-ink transition-transform duration-300 ${open ? 'rotate-45' : '-translate-y-[4px]'}`} />
              <span className={`absolute h-[2px] w-5 bg-ink transition-transform duration-300 ${open ? '-rotate-45' : 'translate-y-[4px]'}`} />
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-40 flex flex-col justify-center bg-paper px-8 md:hidden"
          >
            {[...LINKS, { id: 'playground', label: 'Playground' }].map((l, i) => (
              <motion.button
                key={l.id}
                initial={{ y: 40, opacity: 0 }}
                animate={{ y: 0, opacity: 1, transition: { delay: 0.25 + i * 0.06, duration: 0.6, ease: [0.16, 1, 0.3, 1] } }}
                onClick={() => go(l.id)}
                className="border-b border-line py-4 text-left font-display text-5xl font-semibold tracking-tightest"
              >
                {l.label}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
