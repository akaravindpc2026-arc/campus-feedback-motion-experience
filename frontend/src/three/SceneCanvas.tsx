import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { gsap } from 'gsap'
import type { Snippet } from '../lib/api'
import { LABELS, type Label } from '../lib/colors'
import { isSmallScreen, prefersReducedMotion } from '../lib/device'
import { sceneStore } from '../lib/store'
import { makeCardTexture } from './cardTexture'

const FOV = 40
const CARD_W = 2
const CARD_H = 2.5

interface Pose { x: number; y: number; z: number; rx: number; ry: number; rz: number; s: number; o: number }
const pose = (): Pose => ({ x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1, o: 1 })

interface Card {
  mesh: THREE.Mesh
  mat: THREE.MeshBasicMaterial
  tex: THREE.CanvasTexture
  label: Label
  order: number // interleaved order (for the ring)
  rank: number // rank within its sentiment pile
  perLabel: number
  seed: number[] // 6 normalised randoms in [-1, 1]
  intro: { v: number }
  opacity: number
}

function mulberry32(a: number) {
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const smooth = (x: number) => x * x * (3 - 2 * x)

export default function SceneCanvas({ snippets }: { snippets: Snippet[] | null }) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const apiRef = useRef<{ setCards: (s: Snippet[]) => void } | null>(null)

  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !isSmallScreen(), alpha: true, powerPreference: 'high-performance' })
    } catch {
      return // WebGL unavailable: the page still works without the 3D scene
    }

    const reduced = prefersReducedMotion()
    let small = isSmallScreen()
    let W = window.innerWidth
    let H = window.innerHeight
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2))
    renderer.setSize(W, H)
    renderer.setClearColor(0x000000, 0)
    wrap.appendChild(renderer.domElement)
    renderer.domElement.style.display = 'block'

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(FOV, W / H, 0.1, 80)
    let camZ = small ? 14 : 11
    camera.position.set(0, 0.5, camZ)
    camera.lookAt(0, 0, 0)

    const geo = new THREE.PlaneGeometry(CARD_W, CARD_H)
    let cards: Card[] = []
    let disposed = false
    let sm = 0 // smoothed t
    let spin = 0
    let time = 0
    const mouse = { x: 0, y: 0 }
    const a = pose()
    const b = pose()

    const dims = () => {
      const halfH = Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * camZ
      return { halfH, halfW: halfH * (W / H), cs: small ? 0.7 : 1 }
    }

    // layout 0 scatter, 1 piles, 2 ring, 3 receded
    function layout(l: number, c: Card, out: Pose) {
      const { halfH, halfW, cs } = dims()
      const s = c.seed
      if (l === 0) {
        out.x = s[0] * halfW * 1.02
        out.y = s[1] * halfH * 0.9
        out.z = s[2] * 3.5 - 1.5
        out.rx = s[3] * 0.4
        out.ry = s[4] * 0.55
        out.rz = s[5] * 0.6
        out.s = cs * (0.8 + (s[2] + 1) * 0.2)
        out.o = out.z < -3 ? 0.55 : 0.95
      } else if (l === 1) {
        const li = LABELS.indexOf(c.label)
        const spacing = (2 / 3) * halfW
        const k = c.rank - (c.perLabel - 1) / 2
        out.x = (li - 1) * spacing + k * 0.07 + s[0] * 0.05
        out.y = 0.35 + k * 0.045
        out.z = c.rank * 0.12
        out.rx = 0
        out.ry = 0
        out.rz = k * 0.05 + s[5] * 0.03
        out.s = cs * 0.98
        out.o = 1
      } else {
        const R = (small ? 2.9 : 4.4) * (l === 3 ? 1.6 : 1)
        const th = (c.order / Math.max(cards.length, 1)) * Math.PI * 2 + spin
        out.x = Math.sin(th) * R
        out.z = Math.cos(th) * R - R * 0.35 - (l === 3 ? 14 : 0)
        out.y = Math.sin(c.order * 1.7) * 0.28 + (l === 3 ? s[1] * 3 : 0)
        out.rx = 0
        out.ry = th
        out.rz = 0
        out.s = cs * 0.95
        const front = Math.cos(th)
        out.o = l === 3 ? 0 : front > -0.15 ? 1 : 0.4
      }
    }

    async function setCards(snippets: Snippet[]) {
      try {
        await document.fonts.load('600 40px "Inter Tight"')
        await document.fonts.load('600 20px Inter')
        await document.fonts.ready
      } catch { /* continue with fallback fonts */ }
      if (disposed) return

      const byLabel: Record<Label, Snippet[]> = { Negative: [], Neutral: [], Positive: [] }
      snippets.forEach((s) => byLabel[s.sentiment]?.push(s))
      const per = Math.max(...LABELS.map((l) => byLabel[l].length), 1)
      const tw = small ? 384 : 512
      const th = Math.round(tw * (CARD_H / CARD_W))
      const maxAniso = renderer.capabilities.getMaxAnisotropy()

      const created: Card[] = []
      let order = 0
      for (let r = 0; r < per; r++) {
        for (const lab of LABELS) {
          const sn = byLabel[lab][r]
          if (!sn) continue
          const tex = makeCardTexture(sn.text, lab, tw, th, maxAniso)
          const mat = new THREE.MeshBasicMaterial({
            map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: false, toneMapped: false, opacity: 0,
          })
          const mesh = new THREE.Mesh(geo, mat)
          mesh.visible = false
          const rnd = mulberry32(order * 977 + 13)
          created.push({
            mesh, mat, tex, label: lab, order: order++, rank: r, perLabel: byLabel[lab].length,
            seed: Array.from({ length: 6 }, () => rnd() * 2 - 1),
            intro: { v: 0 }, opacity: 0,
          })
          scene.add(mesh)
        }
      }
      cards = created
      cards.forEach((c, i) =>
        gsap.to(c.intro, { v: 1, duration: reduced ? 0.01 : 1.5, ease: 'power3.out', delay: reduced ? 0 : 1.0 + i * 0.035 }),
      )
    }
    apiRef.current = { setCards }

    function update() {
      const dt = Math.min(gsap.ticker.deltaRatio(60) / 60, 0.05)
      time += dt
      const target = THREE.MathUtils.clamp(sceneStore.t, 0, 3)
      sm += (target - sm) * (1 - Math.exp(-dt * 7))

      const hidden = sm > 2.985 && target > 2.985
      wrap!.style.visibility = hidden ? 'hidden' : 'visible'
      if (hidden || cards.length === 0) return

      if (!reduced) spin += dt * 0.16
      if (!small && !reduced) {
        camera.position.x += (mouse.x * 0.55 - camera.position.x) * 0.05
        camera.position.y += (0.5 + mouse.y * 0.35 - camera.position.y) * 0.05
        camera.lookAt(0, 0, 0)
      }

      const i0 = Math.min(2, Math.floor(sm))
      const f = smooth(sm - i0)
      const floatW = THREE.MathUtils.clamp(1 - sm, 0, 1) + 0.2

      for (const c of cards) {
        layout(i0, c, a)
        layout(i0 + 1, c, b)
        const L = THREE.MathUtils.lerp
        const m = c.mesh
        const fl = reduced ? 0 : Math.sin(time * 0.7 + c.seed[0] * 6) * 0.14 * floatW
        m.position.set(L(a.x, b.x, f), L(a.y, b.y, f) + fl, L(a.z, b.z, f))
        m.rotation.set(
          L(a.rx, b.rx, f) + (reduced ? 0 : Math.sin(time * 0.5 + c.seed[1] * 5) * 0.05 * floatW),
          L(a.ry, b.ry, f),
          L(a.rz, b.rz, f),
        )
        let o = L(a.o, b.o, f)
        if (sceneStore.filter !== 'All' && c.label !== sceneStore.filter) o *= 0.12
        c.opacity += (o - c.opacity) * (1 - Math.exp(-dt * 8))
        const op = c.opacity * c.intro.v
        c.mat.opacity = op
        m.visible = op > 0.01
        m.scale.setScalar(L(a.s, b.s, f) * (0.65 + 0.35 * c.intro.v))
      }
      renderer.render(scene, camera)
    }
    gsap.ticker.add(update)

    const onMouse = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1
      mouse.y = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', onMouse)

    let resizeTimer: number | undefined
    const onResize = () => {
      window.clearTimeout(resizeTimer)
      resizeTimer = window.setTimeout(() => {
        const w = window.innerWidth
        const h = window.innerHeight
        // Mobile browsers resize on address-bar show/hide; ignore height-only jitter.
        if (isSmallScreen() && w === W && Math.abs(h - H) < 160) return
        W = w
        H = h
        small = isSmallScreen()
        camZ = small ? 14 : 11
        camera.position.z = camZ
        camera.aspect = W / H
        camera.updateProjectionMatrix()
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2))
        renderer.setSize(W, H)
      }, 120)
    }
    window.addEventListener('resize', onResize)

    return () => {
      disposed = true
      apiRef.current = null
      gsap.ticker.remove(update)
      window.removeEventListener('pointermove', onMouse)
      window.removeEventListener('resize', onResize)
      window.clearTimeout(resizeTimer)
      cards.forEach((c) => {
        c.tex.dispose()
        c.mat.dispose()
        gsap.killTweensOf(c.intro)
      })
      geo.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  useEffect(() => {
    if (snippets && snippets.length) apiRef.current?.setCards(snippets)
  }, [snippets])

  return <div ref={wrapRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0" />
}
