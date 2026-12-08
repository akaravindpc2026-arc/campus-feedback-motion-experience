import { useRef, type ReactNode } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'

/** Spring-driven 3D tilt that follows the pointer, with a soft lift on hover. */
export default function TiltCard({
  children,
  className = '',
  onClick,
  max = 7,
}: {
  children: ReactNode
  className?: string
  onClick?: () => void
  max?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const spring = { stiffness: 180, damping: 18, mass: 0.5 }
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-max, max]), spring)
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [max, -max]), spring)

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5)
    my.set((e.clientY - r.top) / r.height - 0.5)
  }
  const reset = () => {
    mx.set(0)
    my.set(0)
  }

  return (
    <motion.div
      ref={ref}
      data-cursor
      className={className}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      onPointerMove={onMove}
      onPointerLeave={reset}
      onClick={onClick}
    >
      {children}
    </motion.div>
  )
}
