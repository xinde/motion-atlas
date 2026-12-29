import {
  PI,
  sin,
  tag,
  range,
  pick,
  model,
  group,
  bench,
  post,
  pin,
  pulley,
  arm,
  ring,
  steel,
  orange,
  dark,
  bright,
  brass,
  iron,
  bore,
} from '../lib/solid.js'
import { gear, annulus, meshAngle } from '../lib/gears.js'
import { band } from '../lib/bands.js'

export default model({
  refs: [55, 57],
  cat: '轮系',
  facets: { motion: ['旋转 → 旋转'], purpose: ['换向', '运动合成'], scene: ['工业传动'], also: ['齿轮'] },
  title: '同心双轮差动',
  type: '内外啮合 → 反向旋转',
  desc: '中间小轮同时啮合内外两轮。固定小轮轴，两只同心轮会反向转动。加上两条带，小轮还会公转。',
  detail:
    '图 55 固定中间轴。图 57 用开口带拖动外齿圈，用交叉带反向驱动中心轮。齿圈和中心轮的转速共同决定中间轴的公转速度。切换俯视图可以分清两条带各自的位置。',
  english: {
    title: 'Coaxial differential',
    summary:
      'A pinion meshes with a sun and a ring. Fix its axle for opposite rotation, or add two belts to make it orbit.',
    detail:
      'Fig. 55 holds the intermediate axle fixed. In Fig. 57 an open belt drives the outer ring and a crossed belt drives the sun in reverse. Their speeds together determine how fast the intermediate axle orbits. Use top view to distinguish the belt paths.',
    aliases: { 55: 'Concentric gear pair', 57: 'Twin-belt planetary train' },
  },
  controls: [pick('驱动方式', ['定轴小轮', '双带差动']), range('中心轮齿数', 16, 30, 2, 22, ' 齿')],
  presets: { 57: [1, 22] },
  aliases: { 55: '同心内外齿轮', 57: '双带行星轮系' },
  build(g, [dual, n]) {
    const p = 14,
      N = n + 2 * p,
      m = (dual ? 3.48 : 4.058) / N,
      r = (m * N) / 2,
      d = (m * (p + n)) / 2,
      y = dual ? -0.963 : 0,
      h = y - r - 0.554,
      H = 2.016 - y
    bench(g, h, 5.362, 4.054)
    post(g, 0, y, h, -1.471, 1.433)
    const hub = group(g, 0, y)
    const rim = annulus(hub, 0, 0, 0, N, m)
    const sun = gear(hub, 0, 0, 0, n, m, dual ? orange : steel)
    const carrier = group(hub)
    const planet = gear(carrier, d, 0, 0, p, m, dual ? bright : orange)
    arm(carrier, brass, d, -0.441, 0.178, 0.176, { bush: false, flat: true })
    pin(carrier, d, 0, -0.536, 0.307)
    ring(rim, dark, 0, 0, -0.439, r + 0.259, r + 0.085, 0.465, 0.012)
    pulley(rim, 0, 0, -0.736, r + 0.206, iron, 0.19, 6, bore, false)
    const R = r + 0.259,
      u = 0.621
    let main
    if (dual) {
      const input = group(hub, 0, H, 0)
      post(g, 0, H + y, h, -1.482, 1.453)
      main = pulley(input, 0, 0, -0.34, 0.493, orange, 0.477, 0)
      pulley(sun, 0, 0, 0.895, u, iron, 0.497, 4)
      ring(sun, iron, 0, 0, 0.448, 0.151, bore, 0.516, 0.009)
      ring(main, brass, 0, 0, 0.626, 0.155, bore, 1.149, 0.008)
      pulley(main, 0, 0, 1.235, 0.417, orange, 0.432, 3)
      band(
        hub,
        [
          [0, 0, R],
          [0, H, 0.493],
        ],
        -0.34,
        0.226
      )
      band(
        hub,
        [
          [0, 0, u],
          [0, H, -0.417],
        ],
        0.895,
        0.177,
        0.049,
        (i, t) => (i ? 1 : -1) * 0.187 * sin(t * PI) ** 2
      )
    }
    return {
      move(t) {
        const s = dual ? (-t * 0.417) / u : (-t * p) / n,
          b = dual ? (t * 0.493) / R : (t * p) / N,
          c = (n * s + N * b) / (N + n)
        sun.rotation.z = s
        rim.rotation.z = b
        carrier.rotation.z = c
        planet.rotation.z = meshAngle(s - c, n, p)
        if (main) main.rotation.z = t
      },
      labels: [tag('中间轮', planet, 0, 0, 0.383), tag('内齿圈', rim, -r - 0.127, 0, 0.199, -1)],
      metric: '内齿圈 ' + N + ' 齿 · 中间轮 ' + p + ' 齿',
    }
  },
})
