import {
  sin,
  sqrt,
  deg,
  xy,
  crossing,
  face,
  place,
  bench,
  post,
  pin,
  group,
  box,
  arm,
  ring,
  sector,
  disc,
  rodY,
  model,
  pick,
  range,
  tag,
  steel,
  iron,
  brass,
  orange,
} from '../lib/solid.js'
import { connecting, Yguide } from '../lib/linkage.js'

function arcRail(g, z, r, a, b) {
  const p = group(g, 0, 0, z)
  for (const k of [-1, 1]) {
    const R = r + k * 0.201
    sector(p, orange, 0, 0, 0, R + 0.066, R - 0.066, a, b, 0.213, 0.012)
  }
  for (const u of [a, b]) place(box(p, iron, 0, 0, 0, 0.546, 0.134, 0.217), xy(0, 0, r, u), u)
  return p
}

export default model({
  refs: [203, 210],
  cat: '连杆',
  facets: { motion: ['摆动 → 摆动', '摆动 → 直线'], purpose: ['变速', '行程调节'], scene: ['自动化', '机床'] },
  title: '弧槽变速摇杆',
  type: '等幅摆动 → 非线性输出',
  desc: '滚销沿着随摆杆运动的弧槽行走。切换输出约束，可以让它带动另一根摇臂或沿竖直导轨移动。',
  detail:
    '直槽的方向处处相同，弧槽的切向却随位置变化。模型用槽圆和摇臂端点轨迹的交点确定销位，直动模式则取槽圆与导向线的交点。',
  english: {
    title: 'Curved-slot rocker',
    summary:
      'A roller follows an arc in a rocking arm. It can drive a second rocker or slide along a vertical guide.',
    detail:
      'The direction of a straight slot is constant, while the tangent to a curved slot varies along its length. The pin lies where the slot circle meets the arc traced by the rocker tip. In linear mode the guide line replaces that arc.',
    aliases: { 203: 'Curved-slot arm', 210: 'Curved-slot slide' },
  },
  controls: [
    pick('输出约束', ['摇臂', '直动杆']),
    range('输入半角', 8, 24, 1, 18, '°'),
    range('槽半径', 1.198, 1.647, 0.001, 1.411),
  ],
  aliases: { 203: '弧槽摇杆', 210: '弧槽直动杆' },
  presets: { 210: [1, 18, 1.411] },
  build(g, [k, a, r]) {
    const A = [-2.039, -0.474],
      B = [1.796, -0.474],
      L = 1.783,
      D = 1.593,
      h = -2.717
    bench(g, h, 7.413, 3.694)
    post(g, ...A, h, -0.886, 0.38)
    const input = connecting(g, steel, D, 0.135)
    const track = arcRail(input, 0.281, r, k ? 0.671 : -0.467, k ? 2.563 : 1.82)
    track.position.x = D
    const strut = arm(input, iron, r, 0.036, 0.156, 0.12, { holes: [], flat: true })
    place(strut, [D, 0], k ? 2.563 : 1.82)
    disc(strut, iron, r, 0, 0.142, 0.093, 0.299)
    const rod = group(g),
      wrist = pin(g, 0, 0, 0.281, 1.047)
    ring(wrist, brass, 0, 0, 0.427, 0.119, 0.11, 0.228, 0.002)
    if (k) {
      rodY(rod, steel, 0, -1.236, 0.893, 0.107, 2.568)
      Yguide(g, A[0] + D, -0.93, h, 0.893, 1)
    } else {
      post(g, ...B, h, -0.922, 1.107)
      connecting(rod, steel, L, 0.879)
    }
    return {
      move(t) {
        const u = a * deg * sin(t),
          C = xy(...A, D, u)
        const x = A[0] + D
        const q = k ? [x, C[1] + sqrt(r * r - (x - C[0]) ** 2)] : crossing(C, B, r, L)
        place(input, A, u)
        place(wrist, q)
        if (k) place(rod, q)
        else face(rod, B, q)
      },
      labels: [tag('弧槽', track, r * 0.115, r, 0.127, -1), tag('滚销', wrist, 0, 0, 1.127)],
      metric: '摆角范围 ±' + a + '°',
    }
  },
})
