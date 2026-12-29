import {
  PI,
  TAU,
  sin,
  cos,
  round,
  model,
  range,
  group,
  bench,
  box,
  rodX,
  ring,
  turned,
  pin,
  bore,
  disc,
  tube,
  tag,
  brass,
  orange,
  dark,
  iron,
} from '../lib/solid.js'
import { ratchet, ratchetPawl } from '../lib/ratchet.js'

export default model({
  refs: [491],
  cat: '船舶',
  facets: {
    motion: ['旋转 → 旋转', '旋转 → 直线'],
    purpose: ['单向传动', '制动与止逆', '升降'],
    scene: ['船舶', '起重搬运'],
    also: ['棘轮'],
  },
  title: '止回绞盘',
  type: '水平推杆 → 绞缆',
  desc: '长杆带动立式绞盘收缆，底部棘爪在棘齿上逐齿越过。反向受力时，陡直的齿面能挡住棘爪。',
  detail:
    '把相位停在棘爪上升和落下的位置，比较棘齿两侧。推杆越长，同样的手力能产生越大的转矩。绳索用在鼓面上的螺旋路径表示。',
  english: {
    title: 'Ratchet capstan',
    summary:
      'Long bars turn the capstan to haul in rope. A pawl catches a steep tooth face to prevent reverse rotation.',
    detail:
      'Pause as the pawl rises and falls to compare the two sides of each tooth. Longer bars give more torque for the same push. A helical path shows the rope wrapped around the drum.',
  },
  controls: [range('手杆长度', 1.811, 2.825, 0.003, 2.363), range('底轮齿数', 12, 24, 1, 18, ' 齿')],

  build(g, [L, n]) {
    const h = -1.991
    bench(g, h, 6.323, 4.801)
    const G = group(g)
    G.rotation.x = -PI / 2
    pin(G, 0, 0, h + 0.064, 1.743)
    disc(G, dark, 0, 0, h + 0.166, 1.423, 0.33)
    const wheel = ratchet(G, 0, 0, -1.492, 1.031, n, iron, 0.241)
    const pawl = ratchetPawl(G, wheel, 0.322, orange, 0.04)
    box(pawl, dark, 1.213, 0, -0.149, 0.178, 0.267, 0.083)
    const p = group(G)
    turned(
      p,
      iron,
      0,
      0,
      0,
      [
        [-1.312, 0.811],
        [-1.067, 0.896],
        [-0.886, 0.772],
        [-0.683, 0.609],
        [-0.526, 0.558],
        [0.643, 0.558],
        [0.966, 0.692],
        [1.147, 0.901],
        [1.219, 0.917],
      ],
      bore
    )
    ring(p, orange, 0, 0, 1.402, 0.896, bore, 0.357)
    for (let i = 0; i < 4; i++) {
      const q = group(p)
      q.rotation.z = (i * PI) / 2
      rodX(q, brass, (L + 0.802) / 2, 0, 1.413, 0.09, L - 0.802)
      rodX(q, dark, L - 0.133, 0, 1.413, 0.108, 0.312)
    }
    const cord = Array.from({ length: 194 }, (_, i) => {
      const a = i / 193
      return [0.635 * cos(TAU * 4.5 * a), 0.635 * sin(TAU * 4.5 * a), -0.453 + a * 1.006]
    })
    tube(
      G,
      brass,
      [
        [0.635, -2.216, -0.453],
        [0.635, -0.196, -0.453],
        ...cord,
        [-0.635, -0.167, 0.557],
        [-0.635, -2.229, 0.557],
      ],
      0.067,
      true
    )
    return {
      move(t) {
        wheel.rotation.z = t
        p.rotation.z = t
        pawl.set(0, t)
      },
      labels: [tag('推杆', p, L - 0.177, 0, 1.518), tag('棘爪', pawl, 1.174, 0, 0.116, -1)],
      metric: '每齿 ' + round(360 / n) + '°',
    }
  },
})
