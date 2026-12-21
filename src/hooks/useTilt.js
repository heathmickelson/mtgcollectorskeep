// Hover tilt: rotate the element toward the mouse.
// Writes CSS variables straight to the element's style (no React state),
// so moving the mouse never re-renders the component.
const MAX_DEG = 12

export function useTilt() {
  const onMouseMove = (e) => {
    const el = e.currentTarget
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width // 0 (left) .. 1 (right)
    const y = (e.clientY - r.top) / r.height // 0 (top) .. 1 (bottom)
    el.style.setProperty('--ry', `${(x - 0.5) * 2 * MAX_DEG}deg`)
    el.style.setProperty('--rx', `${(0.5 - y) * 2 * MAX_DEG}deg`)
    el.style.setProperty('--gx', `${x * 100}%`) // glare position
    el.style.setProperty('--gy', `${y * 100}%`)
  }
  const onMouseLeave = (e) => {
    const s = e.currentTarget.style
    s.setProperty('--rx', '0deg')
    s.setProperty('--ry', '0deg')
  }
  return { onMouseMove, onMouseLeave }
}
