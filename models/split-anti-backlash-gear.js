import {
  model,
  range,
  bench,
  disc,
  iron,
  orange,
  steel,
  teal,
  brass,
  dark,
  sin,
  TAU,
  xy,
  mix,
  PI,
  tag,
} from '../lib/solid.js'
import { pillar, rig } from '../lib/assemblies/exhibit.js'
import { gear, meshAngle } from '../lib/gears.js'
import { cord } from '../lib/bands.js'

export default model({
  refs: [],
  project: 106,
  modern: true,
  cat: '齿轮',
  facets: {
    motion: ['旋转 → 旋转', '柔性变形'],
    purpose: ['动力传递', '平衡与补偿'],
    scene: ['机床', '机器人'],
    also: ['弹性结构'],
  },
  title: '扭簧消隙双片齿轮',
  type: '旋转 → 旋转',
  desc: '两片同轴齿轮预先错开，分别贴住配对齿的两侧齿面。',
  detail:
    '主片和副片相对错转，分别靠近配对齿轮的两个齿面。侧隙采用齿距的比例，预紧量限制在可用侧隙内。通过窗口可见弧形扭簧以及两片的相位差。',
  english: {
    title: 'Split anti-backlash gear',
    summary: 'A torsion spring biases two gear halves toward opposite flanks.',
    detail:
      'Backlash is specified as a fraction of circular pitch. The spring spreads the halves within that clearance. Compare the two marks and tooth edges during reversal.',
  },
  keywords: '侧隙 预紧角',
  angle: 53,
  controls: [range('齿侧间隙', 0.03, 0.08, 0.005, 0.055), range('预紧比例', 0.18, 0.94, 0.02, 0.78)],
  build(g, [backlash, pre]) {
    bench(g, -2.459, 7.295, 3.559)
    const n = 28,
      k = 17,
      m = 0.129,
      x = -1.156,
      X = x + ((n + k) * m) / 2
    for (const p of [x, X]) {
      pillar(g, p, -2.459, 0, -0.797, 0.511, 0.396)
      disc(g, iron, p, 0, -0.029, 0.123, 1.144)
    }
    const width = 0.25 - backlash / 2
    const halves = [-1, 1].map(s =>
      gear(g, x, 0, s * 0.211, n, m, s > 0 ? orange : steel, { h: 0.15, d: 0.281, width, detail: false })
    )
    const pinion = gear(g, X, 0, 0, k, m, teal, { h: 0.151, d: 0.806, width, detail: false })
    const leaf = cord(g, brass, 0.039, 96, 7)
    for (const [i, o] of halves.entries()) disc(o, dark, i ? -0.916 : 0.916, 0, 0, 0.092, 0.456)
    return rig(
      t => {
        const a = 1.51 * sin(t),
          d = (backlash * pre * TAU) / n
        halves[0].rotation.z = a - d
        halves[1].rotation.z = a + d
        pinion.rotation.z = meshAngle(a, n, k)
        leaf.setPath(v => [...xy(x, 0, 0.911, mix(a - d + 0.164, a + PI + d - 0.164, v)), 0])
      },
      tag('扭簧', leaf, -1.124, 0.971, 0.067),
      tag('预紧副片', halves[1], -0.471, 0.91, 0.152, -1),
      tag('配对轮', pinion, 0.597, 0.451, 0.418)
    )
  },
})
