import {
  T,
  PI,
  TAU,
  mod,
  floor,
  plate,
  hole,
  cos,
  sin,
  bench,
  post,
  bore,
  pulley,
  disc,
  ring,
  box,
  group,
  iron,
  dark,
  steel,
  orange,
  brass,
  tag,
  model,
  range,
} from '../lib/solid.js'

export default model({
  refs: [267],
  cat: '离合',
  facets: {
    motion: ['旋转 → 旋转', '触发 → 启停'],
    purpose: ['单向传动', '离合', '制动与止逆'],
    scene: ['工业传动', '输送设备'],
    also: ['摩擦'],
  },
  title: '偏心楔块单向轮',
  type: '外环换向 → 单向输出',
  desc: '轮缘正向转动，偏心块抵住内壁带动轴心。反向时，偏心块收回，外环空转。',
  detail:
    '把相位停在半圈前后，观察楔块离内壁的间隙。每次回程中间件保持原位。这里直接给出弹簧使楔块开合的运动，没有计算摩擦自锁阈值。',
  english: {
    title: 'Eccentric wedge clutch',
    summary:
      'An eccentric wedge grips the inside of the rim and drives the hub. On reversal it withdraws and the rim idles.',
    detail:
      'Pause just before and after half a turn to see the gap open between wedge and rim. The inner member stays put on each return stroke. The model prescribes the spring action and omits the friction calculation for self-locking.',
  },
  controls: [range('楔块数', 3, 6, 1, 4, ' 块'), range('偏置量', 0.157, 0.287, 0.005, 0.237)],

  build(g, [n, e]) {
    const h = -2.249,
      R = 1.756,
      r = 0.444,
      d = R - e - r - 0.009
    bench(g, h, 4.947, 3.432)
    post(g, 0, 0, h, -1.133, 0.818)
    const out = group(g),
      outer = ring(g, dark, 0, 0, 0, R + 0.248, R, 0.698, 0.029)
    disc(outer, orange, R + 0.126, 0, 0.367, 0.067, 0.041)
    const holder = pulley(g, 0, 0, -0.63, R + 0.189, iron, 0.223, 6)
    ring(holder, steel, 0, 0, 0.168, R + 0.213, R + 0.075, 0.207, 0.009)
    ring(out, steel, 0, 0, 0, 0.436, bore, 0.626)
    const cams = Array.from({ length: n }, (_, i) => {
      const fork = group(out)
      fork.rotation.z = (i * TAU) / n
      box(fork, iron, d / 2 + 0.185, 0, 0.504, d - 0.127, 0.205, 0.178, 0.047)
      disc(fork, brass, d, 0, 0.197, 0.091, 0.946)
      const c = group(fork, d)
      const shape = new T.Shape()
      shape.absarc(e, 0, r - 0.012, 0, TAU)
      hole(shape, 0, 0, 0.114)
      plate(c, orange, shape, 0, 0, 0, 0.52, 0.012)
      return c
    })
    ring(out, iron, 0, 0, 0.429, 0.311, bore, 0.486)
    return {
      move(t) {
        const f = mod(t) / TAU,
          u = PI * (1 - cos(t))
        outer.rotation.z = holder.rotation.z = u
        out.rotation.z = floor(t / TAU) * TAU + (f < 0.5 ? u : TAU)
        cams.forEach(o => (o.rotation.z = f < 0.5 ? 0 : 1.068 * sin(TAU * (f - 0.5))))
      },
      labels: [tag('偏心块', cams[0], e, 0, 0.269), tag('外圈', outer, -R - 0.11, 0, 0.387, -1)],
    }
  },
})
