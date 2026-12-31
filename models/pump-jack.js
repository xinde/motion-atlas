import {
  model,
  range,
  group,
  PI,
  box,
  teal,
  slotted,
  orange,
  pin,
  disc,
  brass,
  tube,
  steel,
  mod,
  TAU,
  cos,
  floor,
  smooth,
  place,
  face,
  tag,
} from '../lib/solid.js'
import { panel } from '../lib/assemblies/exhibit.js'
import { linearActuator } from '../lib/assemblies/cutaway.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  classic: 108,
  classicTopic: 12,
  cat: '起重',
  facets: {
    motion: ['流体 → 机械运动', '往复 → 步进'],
    purpose: ['升降', '增力'],
    scene: ['教学演示', '起重搬运'],
    also: ['流体传动'],
  },
  title: '往复泵分次举升器',
  type: '流体 → 机械运动',
  desc: '手柄连续泵送，举升活塞只在压油行程前进。',
  detail: '按两缸有效面积换算位移。单向阀以理想保压表示，每周期演示两次压油和一次卸压。',
  tryIt: ['在手柄抬起时检查平台高度。', 'Monitor platform height while the handle rises.'],
  reading: [
    {
      label: 'Artobolevsky № 3969 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?context_setLangCode=es&id=26660023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Pump-fed hydraulic jack',
    summary: 'Pump strokes lift the ram in steps while the suction strokes hold it still.',
    detail: 'Area ratio sets travel. Ideal check valves hold pressure during two strokes before release.',
    keywords: '',
  },
  keywords: 'A3969 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('泵活塞半径', 0.16, 0.23, 0.01, 0.21), range('举升缸半径', 0.28, 0.33, 0.01, 0.31)],
  build(g, [a, b]) {
    panel(g, 6.82, 5.46)
    function vertical(x, r) {
      const base = group(g, x, -0.762, 0)
      base.rotation.z = PI / 2
      return linearActuator(base, 0, 0, r)
    }
    const pump = vertical(-1.18, a),
      lift = vertical(1.321, b),
      deck = group(g, 1.321, 0, 0.425)
    box(deck, teal, 0, 0.089, 0, 1.62, 0.166, 0.654)
    const A = [-2.51, 0.878],
      lever = slotted(g, orange, 3.18, 0.831, 0.171, 0.136, 0.78, 2.61, 0.079, [[0, 0, 0.074]])
    pin(g, ...A, 0, 0.931, 0.06)
    const follower = group(g)
    disc(follower, brass, 0, 0, 0.549, 0.131, 0.138)
    pin(follower, 0, 0, 0.618, 0.911, 0.061)
    tube(
      g,
      steel,
      [
        [-1.18, -1.624, 0.425],
        [-1.18, -2.02, 0.425],
        [0.06, -2.12, 0.425],
        [1.321, -2.02, 0.425],
        [1.321, -1.624, 0.425],
      ],
      0.072
    )
    let h = 0
    return measured(
      t => {
        const f = (mod(t) / TAU) * 2.5,
          u = f < 2 ? (1 - cos(f * TAU)) / 2 : 0
        const press = 0.602,
          delta = press * (a / b) ** 2
        h = f < 2 ? delta * (floor(f) + (mod(f, 1) < 0.5 ? u : 1)) : 2 * delta * (1 - smooth((f - 2) * 2))
        const s = press * (0.5 - u),
          P = [-1.18, 0.878 + s]
        pump.move(s)
        lift.move(h - 0.478)
        deck.position.y = 0.878 + h - 0.478
        place(follower, P)
        face(lever, A, P)
      },
      '平台升程',
      () => h,
      '',
      tag('泵杆', lever, 2.7, 0, 0.12, -1),
      tag('举升平台', deck, 0, 0.09, 0.35)
    )
  },
})
