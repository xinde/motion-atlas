import {
  PI,
  floor,
  cos,
  sin,
  acos,
  clamp,
  smooth,
  place,
  model,
  pick,
  range,
  round,
  group,
  box,
  pin,
  ring,
  polygon,
  tag,
  rodY,
  strut,
  orange,
  iron,
  dark,
  brass,
  paint,
  steel,
} from '../lib/solid.js'
import { cord } from '../lib/bands.js'
import { gantry, lineCord } from '../lib/hoist.js'
import { connecting } from '../lib/linkage.js'

function phase(t, begin, end) {
  return clamp((t - begin) / (end - begin), 0, 1)
}
const plummet = model(
  247,
  '间歇',
  '测深铅锤脱扣',
  '底部触发 → 释放重物',
  '探杆接触底面时先向上缩，锁舌随之退回。提起吊杆，沉锤便留在底部。',
  '观察重物下方的横向挡舌和竖直探针。探针碰底以后，锁扣释放，吊杆独自回升。进度条后段倒序复位，便于重复观察。',
  [range('下放行程', 1.594, 2.536, 0.003, 2.086), range('锤体半径', 0.744, 1.181, 0.001, 0.96)],
  (g, [L, R]) => {
    const h = -2.917,
      y = h + 0.86
    gantry(g, 4.218, 3.864, h, 3.351)
    const p = group(g),
      mass = group(g)
    const sleeve = ring(mass, dark, 0, 0, 0, R, 0.366, 1.174, 0.031)
    sleeve.rotation.x = PI / 2
    for (const i of [-1, 1])
      ring(mass, iron, 0, i * 0.451, 0, R + 0.057, 0.371, 0.157, 0.012).rotation.x = PI / 2
    const tip = group(p)
    rodY(tip, brass, 0, -0.727, 0, 0.071, 1.346)
    rodY(tip, orange, 0, -1.383, 0, 0.247, 0.118)
    ring(p, steel, 0, 0.797, 0, 0.211, 0.084, 2.637).rotation.x = PI / 2
    const stop = group(p)
    box(stop, orange, 0, -0.671, 0.152, 0.483, 0.133, 0.129)
    const rope = lineCord(g, 0.043)
    box(g, dark, 0, 3.851, -0.544, 0.33, 0.254, 1.394)
    return {
      move(t) {
        const f = acos(cos(t)) / PI,
          down = smooth(phase(f, 0, 0.412)),
          press = smooth(phase(f, 0.412, 0.556)),
          unlock = smooth(phase(f, 0.578, 0.676)),
          up = smooth(phase(f, 0.688, 1))
        const Y = y + L * (1 - down) + 0.588 - 0.26 * press
        mass.position.y = Y - 0.595 * phase(f, 0.671, 0.716) ** 2
        p.position.y = Y + up * L
        tip.position.y = 0.26 * press
        stop.position.x = 0.272 - 0.25 * unlock
        rope.join([0, 3.714, 0], [0, p.position.y + 2.107, 0])
      },
      labels: [tag('测深锤', mass, R * 0.938, 0.203, 0), tag('探针', tip, 0, -1.413, 0.249, -1, 1)],
    }
  },
  {
    angle: 82,
    detachedAt: t => {
      // The released mass falls freely until it touches the base.
      const f = acos(cos(t)) / PI
      return f > 0.659 && f < 0.717
    },
  }
)

const hooks = model(
  251,
  '间歇',
  '打桩机脱钩',
  '提升 → 自动释放',
  '两爪托住锤头上方的横销。到达上方限位位置后，抓钩张开，重锤沿导轨下落。',
  '重锤通过两只对称的钩子悬挂。观察被上端导向件压向中央的两根钩柄，下端便向外分离。下落按简化的位移曲线演示，省略冲击和回弹。',
  [range('提升高度', 1.941, 2.868, 0.003, 2.436), range('抓钩臂长', 0.647, 0.851, 0.003, 0.746)],
  (g, [L, r]) => {
    const h = -3.271,
      Y = h + 1.427,
      H = Y + L + r + 1.717
    gantry(g, 3.237, H, h, 3.623)
    const mass = group(g)
    box(mass, dark, 0, -0.927, 0, 1.828, 0.973, 1.143)
    box(mass, steel, 0, -0.489, 0, 1.838, 0.195, 1.169)
    box(mass, orange, 0, -0.251, 0, 0.326, 0.411, 0.279)
    box(mass, iron, 0, 0, 0, 1.024, 0.162, 0.421)
    for (const i of [-1, 1]) {
      box(g, iron, i * 0.93, (H + h) / 2, 0.721, 0.179, H - h, 0.211)
      box(g, dark, i * 1.191, H - 0.137, 0.693, 0.542, 0.222, 0.127)
      box(g, paint, i * 1.448, (H + h) / 2, 0, 0.373, H - h, 0.536)
      box(g, dark, i * 0.948, H - 0.704, 0.182, 0.222, 1.188, 0.29)
      box(g, iron, i * 0.948, H - 0.088, -0.491, 0.223, 0.246, 1.489)
    }
    const carrier = group(g)
    box(carrier, iron, 0, 0, -0.357, 1.523, 0.271, 0.21)
    const arms = [-1, 1].map(i => {
      const arm = connecting(carrier, orange, r * 2, 0, 0.127, { holes: [[r, 0, 0.076]], flat: true })
      pin(carrier, i * 0.671, 0, -0.416, 0.287, 0.068)
      box(arm, brass, -0.015, i * 0.157, 0, 0.129, 0.181, 0.267)
      return arm
    })
    const wire = lineCord(g, 0.051)
    box(g, paint, 0, H, -0.687, 0.314, 0.247, 1.276)
    return {
      move(t) {
        const f = acos(cos(t)) / PI,
          lift = smooth(phase(f, 0.034, 0.591)),
          open = smooth(phase(f, 0.591, 0.719))
        const u = 0.531 * open
        carrier.position.y = Y + lift * L + r - 0.184
        const free = phase(f, 0.719, 1)
        mass.position.y = Y + lift * L * (1 - free * free)
        arms.forEach((p, j) => {
          const i = 2 * j - 1
          place(p, [i * (0.671 + r * sin(u)), -r * cos(u)], PI / 2 + i * u)
        })
        wire.join([0, H - 0.132, -0.351], [0, carrier.position.y + 0.139, -0.351])
      },
      labels: [tag('吊钩', arms[0], 0.19, 0, 0.147, -1), tag('重锤', mass, 0.693, -0.765, 0.576)],
      metric: '落程 ' + round(L),
    }
  },
  { angle: 109 }
)
const otis = model(
  278,
  '间歇',
  '弹簧止落平台',
  '吊绳失张 → 两侧锁止',
  '吊绳张紧时，两只爪缩在平台内。模拟吊绳失去张力，止动爪向两侧伸出，顶住齿条。',
  '原图通过板簧和两根肘杆把绳的张力传给两只止动爪。把相位停在触发位置，观察滑销和弹簧的相对变化。此例仅演示先后顺序，未模拟真实制动距离和载荷。',
  [pick('工况', ['正常升降', '触发止落'], 1), range('升降幅度', 0.777, 1.497, 0.01, 1.207)],
  (g, [k, H]) => {
    const h = -2.949,
      n = 12,
      p = 0.447
    gantry(g, 4.761, 3.108, h, 3.493)
    for (const i of [-1, 1]) {
      const rack = group(g, 2.118 * i, h)
      rack.scale.x = -i
      const points = [
        [0, 0],
        [0.316, 0],
      ]
      for (let j = 0; j < n; j++) points.push([0.525, p * (j + 1)], [0.316, p * (j + 1)])
      points.push([0, n * p])
      polygon(rack, iron, points, 0, 0.644)
    }
    const deck = group(g)
    box(deck, paint, 0, -0.407, 0, 2.772, 0.516, 1.411)
    const arms = [-1, 1].map(i => {
      const a = group(deck)
      box(a, orange, 0, 0, 0, 0.574, 0.202, 0.361)
      const rod = strut(deck, brass, [0, 0, 0], [1, 0, 0], 0.058)
      return { a, rod, i }
    })
    const pinHead = group(deck)
    rodY(pinHead, steel, 0, 0.659, 0, 0.095, 0.952)
    ring(deck, dark, 0, 0.201, 0, 0.214, 0.109, 0.521).rotation.x = PI / 2
    box(pinHead, iron, 0, 0.774, 0.123, 0.646, 0.079, 0.388)
    const wire = lineCord(g, 0.046),
      leaf = cord(deck, orange, 0.058, 55)
    for (const i of [-1, 1]) box(deck, steel, i * 1.089, -0.063, 0.326, 0.159, 0.206, 0.142, 0.017)
    box(g, steel, 0, 3.047, -0.612, 0.282, 0.223, 1.194)
    return {
      move(t) {
        const f = acos(cos(t)) / PI,
          v = k ? smooth(phase(f, 0.56, 0.735)) : 0,
          y = k ? H * (2 * smooth(phase(f, 0, 0.514)) - 1) : H * sin(t)
        const notch = h + p * floor((H - h - 0.141) / p) + 0.117
        deck.position.y = y + (notch - H) * smooth(phase(f, 0.423, 0.622))
        pinHead.position.y = 0.166 - 0.295 * v
        for (const { a, rod, i } of arms) {
          const x = i * (1.237 + 0.11 * v)
          a.position.x = x
          rod.join([i * 0.272, 0.832 - 0.295 * v, 0.076], [x, 0.166, 0.076])
        }
        wire.join([0, 2.937, 0], [0, deck.position.y + 1.141 + pinHead.position.y, 0])
        leaf.setPath(u => [2.179 * (u - 0.5), 0.1 + (0.559 - 0.295 * v) * sin(PI * u), 0.317])
      },
      labels: [tag('止动爪', arms[0].a, 0, 0, 0.194, -1), tag('吊销', pinHead, 0, 1, 0.083)],
    }
  },
  { angle: 138 }
)
export default [plummet, hooks, otis]
