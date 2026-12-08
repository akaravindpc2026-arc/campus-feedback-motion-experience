import { useEffect, useState } from 'react'
import Backdrop from './components/Backdrop'
import ApiStatus from './components/ApiStatus'
import Loader from './components/Loader'
import Nav from './components/Nav'
import Cursor from './motion/Cursor'
import SmoothScroll from './motion/SmoothScroll'
import { getLenis } from './motion/lenisRef'
import SceneCanvas from './three/SceneCanvas'
import Hero from './sections/Hero'
import Story from './sections/Story'
import Sentiment from './sections/Sentiment'
import Categories from './sections/Categories'
import Words from './sections/Words'
import Playground from './sections/Playground'
import Model from './sections/Model'
import Footer from './sections/Footer'
import { useApi } from './lib/useApi'
import type { SnippetsPayload } from './lib/api'
import { isSmallScreen } from './lib/device'

export default function App() {
  // Fewer cards on small screens keeps the 3D scene smooth on phones.
  const perLabel = isSmallScreen() ? 6 : 12
  const snippets = useApi<SnippetsPayload>(`/api/snippets?per_label=${perLabel}`)
  const [patience, setPatience] = useState(false)

  useEffect(() => {
    const t = window.setTimeout(() => setPatience(true), 4000)
    return () => window.clearTimeout(t)
  }, [])

  // The intro curtain lifts when the review cards' data has arrived (or failed, or 4 s passed).
  const ready = snippets.status !== 'loading' || patience

  useEffect(() => {
    const lenis = getLenis()
    if (!ready) {
      lenis?.stop()
      document.body.style.overflow = 'hidden'
    } else {
      lenis?.start()
      document.body.style.overflow = ''
    }
  }, [ready])

  return (
    <>
      <SmoothScroll />
      <Cursor />
      <Backdrop />
      <SceneCanvas snippets={snippets.status === 'ok' ? snippets.data.items : null} />
      <Loader ready={ready} />
      <Nav visibleAfter={ready} />
      <ApiStatus />
      <main className="relative z-10">
        <Hero ready={ready} />
        <Story />
        <Sentiment />
        <Categories />
        <Words />
        <Playground />
        <Model />
      </main>
      <Footer />
    </>
  )
}
