import {
  sqrt,
  xy,
  round,
  range,
  model,
  bench,
  post,
  group,
  pin,
  pulley,
  box,
  tag,
  place,
  face,
  orange,
  iron,
  dark,
  steel,
} from '../lib/solid.js'
import { gear, meshAngle } from '../lib/gears.js'
import { connecting } from '../lib/linkage.js'

// Fixed length output link with the far end constrained by a straight guide.
function traverse(g, C, h, L, maxStroke, z) {
  const rod = connecting(g, steel, L, z, 0.179)
  const slide = group(g)
  pin(slide, 0, 0, z - 0.095, z + 0.32, 0.103, -1)
  box(slide, orange, 0.136, 0, z + 0.435, 0.779, 0.473, 0.327)
  const W = 2 * maxStroke + 1.115,
    X = C[0] + L
  box(g, iron, X, C[1] - 0.36, z + 0.44, W, 0.224, 0.387)
  for (const s of [-1, 1]) {
    const H = C[1] - 0.461 - h
    box(g, dark, X + s * (W / 2 - 0.175), h + H / 2, z + 0.439, 0.298, H, 0.391)
  }
  return {
    rod,
    slide,
    set(p) {
      const q = [p[0] + sqrt(L ** 2 - (p[1] - C[1]) ** 2), C[1]]
      face(rod, p, q)
      place(slide, q)
    },
  }
}

export default model({
  refs: [142],
  cat: '轮系',
  facets: {
    motion: ['旋转 → 直线', '旋转 → 旋转'],
    purpose: ['行程调节', '往复驱动', '进给', '运动合成'],
    scene: ['纺织与缝纫'],
    also: ['齿轮', '连杆'],
  },
  title: '行星变程排线机构',
  type: '公转与自转 → 变行程往复',
  desc: '固定的太阳轮迫使行星轮在公转时自转。轮上的偏心销时而靠近主轴，时而远离主轴。',
  detail:
    '观察滑块连续几次换向的位置。行星轮上偏心销的转动与公转速度不同，合成半径发生周期变化，适合让纱线在卷筒上逐渐改变往复范围。',
  english: {
    title: 'Planetary traverse',
    summary:
      'A fixed sun gear makes the planet spin as it orbits. An offset pin moves toward and away from the main shaft.',
    detail:
      'Compare the slider’s reversal points over several strokes. The pin circles the planet axis at a different rate from the planet’s orbit, so its distance from the main shaft varies cyclically. This changes the width of the yarn traverse as a spool winds.',
  },
  controls: [range('偏心半径', 0.336, 0.68, 0.004, 0.496), range('行星轮齿数', 24, 36, 2, 30, ' 齿')],

  build(g, [r, N]) {
    const n = 12,
      m = 2.74 / (n + N),
      D = 1.37,
      C = [-2.069, 0.161],
      h = -2.617
    bench(g, h, 9.831, 3.958)
    post(g, ...C, h, -1.386, 0.301)
    const disk = pulley(g, ...C, -0.641, 2.156, iron, 0.247, 6)
    gear(g, ...C, 0, n, m, dark)
    const gear2 = gear(disk, D, 0, 0.641, N, m, orange, { window: 0 })
    pin(disk, D, 0, -0.125, 0.944)
    pin(gear2, r, 0, 0.19, 0.779)
    const out = traverse(g, C, h, 4.161, D + r, 0.643)
    return {
      move(t) {
        disk.rotation.z = t
        gear2.rotation.z = meshAngle(-t, n, N)
        const point = xy(...xy(...C, D, t), r, t + gear2.rotation.z)
        out.set(point)
      },
      labels: [tag('行星轮', gear2, 0, 0, 0.39, -1), tag('排线滑块', out.slide, 0.116, 0, 1.283)],
      metric: '合成半径 ' + round(D - r, 3) + ' ~ ' + round(D + r, 3),
    }
  },
})
