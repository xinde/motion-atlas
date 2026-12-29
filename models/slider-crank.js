import {
  T,
  PI,
  sqrt,
  xy,
  face,
  place,
  model,
  range,
  round,
  bench,
  post,
  arm,
  pin,
  bore,
  group,
  box,
  ring,
  bolt,
  plate,
  hole,
  polygon,
  rodX,
  tag,
  steel,
  orange,
  paint,
  dark,
  bright,
  iron,
} from '../lib/solid.js'
import { balancedWheel } from '../lib/assemblies/flywheel.js'

// The guide cartridge is bored in X. Its independent clevis has a bore in Z.
// The rod travels in a third plane in front of both linear bearings.
function carriage(g, x, r, L) {
  const c = x + L,
    Z = -0.4,
    dy = -0.679,
    edge = r + 0.96,
    span = edge * 2 + 0.42
  const f = group(g, c, 0, Z)
  box(f, dark, 0, -1.928, 0, span, 0.218, 2.056)
  for (const i of [-1, 1]) {
    const a = edge * i
    box(f, paint, a, -1.34, 0, 0.348, 1.056, 1.89, 0.058)
    const s = new T.Shape()
    s.moveTo(-0.944, -0.309)
    s.lineTo(0.944, -0.309)
    s.lineTo(0.944, 0.221)
    s.lineTo(-0.944, 0.221)
    s.closePath()
    for (const j of [-1, 1]) {
      hole(s, j * 0.535, 0, 0.156)
      bolt(f, a, dy + 0.25, j * 0.693, 0.088, true)
      bolt(f, a, -1.547, j * 0.954, 0.103).rotation.y = j === 1 ? 0 : PI
    }
    plate(f, iron, s, a, dy, 0, 0.379, 0.022).rotation.y = PI / 2
    rodX(f, bright, 0, dy, i * 0.535, 0.123, span + 0.152)
    for (const j of [-1, 1]) {
      ring(f, dark, a * j, dy, i * 0.535, 0.177, 0.134, 0.421, 0.009).rotation.y = PI / 2
      rodX(f, iron, j * (span / 2 + 0.081), dy, i * 0.535, 0.091, 0.011)
    }
    box(f, iron, 0, -1.391, i * 0.793, span - 0.456, 0.285, 0.108, 0.02)
  }
  const slide = group(g, 0, 0, Z)
  const body = new T.Shape()
  body.moveTo(-0.777, -0.289)
  body.lineTo(0.777, -0.289)
  body.lineTo(0.777, 0.289)
  body.lineTo(-0.777, 0.289)
  body.closePath()
  for (const side of [-1, 1]) {
    hole(body, 0.535 * side, 0, 0.232)
    ring(slide, dark, 0, dy, side * 0.535, 0.191, 0.134, 1.169, 0.008).rotation.y = PI / 2
  }
  plate(slide, orange, body, 0, dy, 0, 1.118, 0.038).rotation.y = PI / 2
  polygon(
    slide,
    orange,
    [
      [-0.505, -0.342],
      [0.505, -0.342],
      [0.505, 0.238],
      [-0.505, 0.238],
    ],
    0,
    1.043,
    [[0, 0, bore]],
    0.034
  )
  for (const i of [-1, 1]) for (const j of [-1, 1]) bolt(slide, i * 0.356, 0.279, j * 0.35, 0.069, true)
  ring(slide, dark, 0, 0, 0.731, 0.284, bore, 0.418, 0.02)
  ring(slide, bright, 0, 0, 0.966, 0.211, bore, 0.052, 0.007)
  pin(slide, 0, 0, -0.543, 1.308)
  return slide
}

export default model({
  refs: [92],
  cat: '连杆',
  facets: {
    motion: ['旋转 → 直线', '直线 → 旋转'],
    purpose: ['往复驱动', '动力转换'],
    scene: ['发动机', '机床', '泵与压缩机', '汽车', '金属加工'],
  },
  title: '曲柄滑块机构',
  type: '旋转运动 → 直线往复',
  desc: '曲柄旋转，连杆推拉滑块，使它沿导轨做直线往复运动。',
  detail:
    '曲柄与连杆共线时，滑块到达行程端点并换向。固定曲柄半径，只改变连杆长度，两个端点会一起平移。它们之间的距离始终是曲柄半径的两倍。',
  english: {
    title: 'Slider-crank mechanism',
    summary:
      'As the crank turns, the connecting rod pushes and pulls the slider along a straight pair of guides.',
    detail:
      'The slider reverses whenever the crank and connecting rod line up. Keep the crank radius fixed and change the rod length. Both end positions shift together, so the stroke stays equal to twice the crank radius.',
    keywords:
      'crank and connecting rod|piston|ram|reciprocating compressor|piston engine|punch press|reciprocating motion',
  },
  controls: [range('曲柄半径', 0.65, 1.3, 0.01, 1.18), range('连杆长度', 4.4, 4.95, 0.01, 4.56)],
  legacy: 1,
  angle: 57,
  use: '往复压缩机、活塞发动机、冲床',
  keywords: '曲柄连杆 滑枕 活塞 Slider crank',
  build(g, [r, L]) {
    const x = -2.39,
      w = L + r + 3.31
    bench(g, -2.04, w, 3.382, w / 2 - 4.54, -0.107)
    post(g, x, 0, -2.04, -0.967, 0.375, 0.104, 0.521, 0.448)
    const fly = balancedWheel(g, x, 0, r)
    const crank = place(arm(g, orange, r, 0.245, 0.308, 0.23, { flat: true }), [x, 0])
    pin(crank, r, 0, -0.118, 0.663)
    const rod = arm(g, steel, L, 0.758, 0.258, 0.252)
    const slide = carriage(g, x, r, L)
    return {
      move(t) {
        fly.rotation.z = crank.rotation.z = t
        const p = xy(x, 0, r, t),
          s = p[0] + sqrt(L * L - p[1] ** 2)
        slide.position.x = s
        face(rod, p, [s, 0])
      },
      labels: [
        tag('曲柄', crank, 0.41 * r, 0.04, 0.126, -1),
        tag('连杆', rod, L * 0.55, 0, 0.139),
        tag('滑块', slide, 0.32, -0.45, 0.785),
      ],
      metric: '往复行程 ' + round(2 * r),
    }
  },
})
