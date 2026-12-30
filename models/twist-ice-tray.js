import {
  model,
  range,
  bench,
  group,
  mix,
  cos,
  sin,
  teal,
  bright,
  box,
  glass,
  rodX,
  brass,
  orange,
  steel,
  deg,
  red,
  iron,
  min,
  max,
  tag,
} from '../lib/solid.js'
import { pillar, rig } from '../lib/assemblies/exhibit.js'
import { gridSurface } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 24,
  modern: true,
  cat: '弹性结构',
  facets: { motion: ['空间复合运动', '柔性变形'], purpose: ['分离与分拣'], scene: ['家用电器'] },
  title: '自动制冰机扭盘脱冰',
  type: '空间复合运动',
  desc: '托盘一端触及挡块后另一端继续翻转，格壁扭曲脱冰。',
  detail:
    '两端先一起转动。左耳碰到止挡后，右轴继续驱动，沿托盘长度逐渐增加扭角。浅蓝冰块只示意松动阶段，便于倒拖观察格壁变形。',
  english: {
    title: 'Twist ice tray',
    summary: 'The drive twists the tray after its far end reaches a stop.',
    detail:
      'Both ends start together. Once the left ear meets the stop, twist increases toward the drive end. The ice is shown loosening inside its cells so reversing the motion reveals wall deformation.',
  },
  keywords: '挡块角 扭转量',
  angle: 123,
  controls: [range('限位角', 78, 126, 2, 104, '°'), range('扭转量', 9, 32, 1, 23, '°')],
  build(g, [stop, twist]) {
    bench(g, -1.81, 7.683, 3.618)
    for (const s of [-1, 1]) pillar(g, 3.131 * s, -1.81, 0.168, 0, 0.407, 0.751)
    const tray = group(g),
      panels = [],
      ice = []
    function strip(x0, x1, y0, y1, z0, z1, m) {
      const w = gridSurface(tray, m, x0 === x1 ? 1 : 30, 6)
      panels.push((a, b) =>
        w.reshape((u, v) => {
          const x = mix(x0, x1, u),
            y = mix(y0, y1, v),
            z = mix(z0, z1, v)
          const r = a + b * (x / 5.1 + 0.5)
          return [x, y * cos(r) - z * sin(r), z * cos(r) + y * sin(r)]
        })
      )
    }
    strip(-2.55, 2.55, -0.324, -0.324, -1.056, 1.056, teal)
    for (const z of [-1.056, 0, 1.056]) strip(-2.55, 2.55, -0.309, 0.288, z, z, teal)
    for (let i = 0; i <= 5; i++) {
      const x = -2.55 + 1.02 * i
      strip(x, x, -0.312, 0.288, -1.05, 1.05, bright)
      if (i === 5) continue
      for (const s of [-1, 1]) {
        const holder = group(g, x + 0.51, 0, 0)
        const block = box(holder, glass, 0, 0.032, s * 0.519, 0.869, 0.648, 0.969, 0.081)
        ice.push([holder, block])
      }
    }
    const shafts = [-1, 1].map(s => {
      const hub = group(g, s * 2.749, 0, 0)
      rodX(hub, brass, 0, 0, 0, 0.154, 0.326)
      box(hub, s === 1 ? orange : steel, 0, 0.312, 0, 0.232, 0.568, 0.16)
      return hub
    })
    const stopArm = group(g, -2.746, 0, 0)
    stopArm.rotation.x = stop * deg + 0.296
    box(stopArm, red, 0, 0.553, 0, 0.317, 0.248, 0.075)
    box(stopArm, iron, -0.348, 0.315, 0, 0.362, 0.601, 0.155)
    return rig(
      (t, u) => {
        const a = min(stop, u * (stop + twist)) * deg,
          b = max(0, u * (stop + twist) - stop) * deg
        shafts[0].rotation.x = a
        shafts[1].rotation.x = a + b
        panels.forEach(w => w(a, b))
        ice.forEach(([h, c]) => {
          h.rotation.x = a + b * (h.position.x / 5.1 + 0.5)
          c.position.y = 0.029 + 0.101 * b
        })
      },
      tag('止挡耳', shafts[0], 0, 0.503, 0.15, -1),
      tag('扭转端', shafts[1], 0, 0.489, 0.137),
      tag('冰格', ice[5][1], 0, 0.27, 0)
    )
  },
})
