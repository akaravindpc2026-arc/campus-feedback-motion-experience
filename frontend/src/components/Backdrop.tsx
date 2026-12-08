/** Layered, fixed background: soft coloured light pools plus fine film grain. Pure CSS, GPU-cheap. */
export default function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="blob absolute -left-[12vw] top-[8vh] h-[46vw] w-[46vw] rounded-full bg-pos/[0.14] blur-[110px]" />
      <div
        className="blob absolute -right-[10vw] top-[30vh] h-[42vw] w-[42vw] rounded-full bg-neg/[0.13] blur-[110px]"
        style={{ animationDelay: '-6s' }}
      />
      <div
        className="blob absolute bottom-[-10vh] left-[30vw] h-[36vw] w-[36vw] rounded-full bg-neu/[0.14] blur-[110px]"
        style={{ animationDelay: '-12s' }}
      />
      <div className="grain absolute inset-0" />
    </div>
  )
}
