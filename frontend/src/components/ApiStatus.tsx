import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { API_URL, pingHealth } from '../lib/api'

/** Honest offline notice: if the backend is down the page says so instead of showing fake numbers. */
export default function ApiStatus() {
  const [down, setDown] = useState(false)

  useEffect(() => {
    let alive = true
    let wasDown = false
    const check = async () => {
      const ok = await pingHealth()
      if (!alive) return
      if (ok && wasDown) window.location.reload() // backend came back: reload to fetch real data
      wasDown = !ok
      setDown(!ok)
    }
    check()
    const id = window.setInterval(check, 5000)
    return () => { alive = false; window.clearInterval(id) }
  }, [])

  return (
    <AnimatePresence>
      {down && (
        <motion.div
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 40, opacity: 0 }}
          className="fixed bottom-4 left-4 right-4 z-[80] mx-auto max-w-md rounded-2xl bg-ink px-5 py-4 text-sm text-paper shadow-2xl sm:left-auto sm:right-6 sm:mx-0"
        >
          <p className="font-semibold">Can't reach the analysis API</p>
          <p className="mt-1 text-paper/70">
            Expected at <span className="font-mono text-xs">{API_URL}</span>. Start the backend with
            <span className="font-mono text-xs"> python -m uvicorn app.main:app --port 8000</span>; this page reloads automatically once it responds.
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
