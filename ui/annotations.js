// Solve label placement in CSS pixels. Cache UI bounds on resize, then
// choose a leader direction without reading layout in the animation loop.
const overlap = (a, b, gap = 0) => a.l < b.r + gap && a.r > b.l - gap && a.t < b.b + gap && a.b > b.t - gap
export function annotations(canvas) {
  const stage = canvas.parentElement
  let obstacles = [],
    occupied = [],
    W,
    H
  function layout(items, width, height) {
    W = width
    H = height
    const view = canvas.getBoundingClientRect()
    obstacles = []
    for (const el of stage.querySelectorAll('article,#parameters,.tools,.player,.hint')) {
      const r = el.getBoundingClientRect()
      if (!r.width || !r.height) continue
      obstacles.push({
        l: r.left - view.left,
        t: r.top - view.top,
        r: r.right - view.left,
        b: r.bottom - view.top,
      })
    }
    for (const item of items) {
      const { tag } = item
      item.width = tag.lastChild.offsetWidth || (W <= 720 ? 11 : 13) * tag.textContent.length + 18
    }
  }
  function clear() {
    occupied = obstacles.slice()
  }
  function place(item, x, y) {
    const { tag, width, dx, dy } = item
    const compact = W <= 720 || H <= 360
    const half = compact ? 12 : 14
    const anchor = { l: x - 6, r: x + 6, t: y - 6, b: y + 6 }
    if (obstacles.some(r => overlap(anchor, r))) return false
    const length = compact ? 46 : Math.min(131, H * 0.204)
    for (const [sx, sy] of [
      [dx, dy],
      [dx, -dy],
      [-dx, dy],
      [-dx, -dy],
    ]) {
      for (const scale of [1, 0.7, 0.4, 1.3]) {
        const len = scale * length,
          d = len * Math.SQRT1_2
        const tx = x + sx * (d + 21),
          ty = y + sy * d
        const rect = { l: tx + (sx < 0 ? -width : 0), r: tx + (sx > 0 ? width : 0), t: ty - half, b: ty + half }
        if (
          rect.l < 6 ||
          rect.r > W - 6 ||
          rect.t < 5 ||
          rect.b > H - 5 ||
          occupied.some(r => overlap(rect, r, 5))
        )
          continue
        tag.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + sx + ',' + sy + ')'
        tag.firstChild.style.width = len + 'px'
        tag.lastChild.style.transform =
          'translate(' + (d + 21) + 'px,calc(' + d + 'px - 50%)) scale(' + sx + ',' + sy + ')'
        occupied.push(rect, anchor)
        return true
      }
    }
    return false
  }
  return { layout, clear, place }
}
