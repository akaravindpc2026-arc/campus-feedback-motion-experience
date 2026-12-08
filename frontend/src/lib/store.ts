import type { Label } from './colors'

/**
 * Shared, non-reactive state read every frame by the Three.js scene and written by GSAP
 * ScrollTriggers. Kept outside React so scrolling never triggers re-renders.
 *
 * t = story + recede:
 *   0 scattered · 1 sorted into three sentiment piles · 2 ring · 3 receded/hidden
 * `story` is scrubbed by the pinned story; `recede` (0..1) by the section after it. They are separate
 * fields so a fast jump (e.g. nav click) can't have one scrubbed tween overwrite the other.
 */
export const sceneStore: { story: number; recede: number; filter: 'All' | Label; readonly t: number } = {
  story: 0,
  recede: 0,
  filter: 'All',
  get t() {
    return this.story + this.recede
  },
}
