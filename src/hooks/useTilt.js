// Hover tilt: rotate the element toward the mouse.
//
// Performance notes (this runs on every mouse move, so it has to be cheap):
// - Writes CSS variables straight to the element's style (no React state),
//   so moving the mouse never re-renders anything.
// - Measures the card once on mouseenter instead of on every move.
//   getBoundingClientRect() can force the browser to recalculate layout,
//   which is slow on a page with thousands of cards.
// - Batches updates with requestAnimationFrame: at most one style write per
//   screen refresh (~60/sec), even if the mouse fires events faster.
const MAX_DEG = 12

export function useTilt() {
  // Plain object shared by the handlers below (not state: changing it must not re-render).
  const t = { rect: null, frame: 0, x: 0.5, y: 0.5 }

  const apply = (el) => {
    t.frame = 0
    el.style.setProperty('--ry', `${(t.x - 0.5) * 2 * MAX_DEG}deg`)
    el.style.setProperty('--rx', `${(0.5 - t.y) * 2 * MAX_DEG}deg`)
    el.style.setProperty('--gx', `${t.x * 100}%`) // glare position
    el.style.setProperty('--gy', `${t.y * 100}%`)
  }

  const onMouseEnter = (e) => { t.rect = e.currentTarget.getBoundingClientRect() }

  const onMouseMove = (e) => {
    const el = e.currentTarget
    const r = t.rect ?? (t.rect = el.getBoundingClientRect())
    t.x = (e.clientX - r.left) / r.width // 0 (left) .. 1 (right)
    t.y = (e.clientY - r.top) / r.height // 0 (top) .. 1 (bottom)
    // Only schedule one frame at a time; later moves just update t.x / t.y.
    if (!t.frame) t.frame = requestAnimationFrame(() => apply(el))
  }

  const onMouseLeave = (e) => {
    cancelAnimationFrame(t.frame)
    t.frame = 0
    t.rect = null
    const s = e.currentTarget.style
    s.setProperty('--rx', '0deg')
    s.setProperty('--ry', '0deg')
  }

  return { onMouseEnter, onMouseMove, onMouseLeave }
}
