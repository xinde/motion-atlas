import {
  model,
  range,
  iron,
  teal,
  orange,
  disc,
  dark,
  box,
  steel,
  smooth,
  phase,
  mix,
  tag,
} from '../lib/solid.js'
import { panel, drum, blade, ceramic, rig } from '../lib/assemblies/exhibit.js'
import { ribbon } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 42,
  modern: true,
  cat: '输送',
  facets: { motion: ['曲线轨迹', '往复 → 步进'], purpose: ['换向', '进给'], scene: ['办公文具'] },
  title: '双面打印翻纸通道',
  type: '曲线轨迹',
  desc: '纸尾经过拨门后，辊组反转，把纸张导入另一条回路。',
  detail:
    '纸尾离开分流点后，右侧辊组先停车，再反向送料。下方拨门在停顿时抬起，把回退的纸导向下支路。反拖会沿同一路径回到起点。',
  english: {
    title: 'Duplex paper inverter',
    summary: 'A reversing roller feeds a page back into the lower branch.',
    detail:
      'The tip of the diverter moves while the page is clear and the rollers are stopped. On reversal the trailing edge enters the lower channel. Scrubbing backward retraces the path.',
  },
  keywords: '纸长 换向时机',
  angle: 120,
  controls: [range('纸长', 1.45, 2.8, 0.05, 2.25), range('换向点', 0.36, 1.09, 0.01, 0.63)],
  build(g, [length, shift]) {
    panel(g, 9.244, 4.614)
    const rolls = []
    function pair(x, y, r) {
      for (const s of [-1, 1]) {
        const drumPart = drum(g, s === 1 ? iron : teal, x, y + s * (r + 0.084), 0.165, r, 0.289)
        rolls.push([drumPart, s, r, x, y])
      }
    }
    pair(1.771, 0, 0.585)
    pair(-3.449, 0, 0.282)
    pair(-3.449, -1.384, 0.294)
    const diverter = blade(g, orange, -1.827, -0.63, 0.407, 1.391, 0.164, 0.144)
    disc(g, dark, -1.827, -0.63, 0.169, 0.181, 0.311)
    const page = ribbon(g, ceramic, 0.165, 0.078, 0.261, 92)
    for (const s of [-1, 1]) box(g, steel, 3.471, s * 0.32, 0.143, 1.611, 0.181, 0.238)
    return rig(
      (t, u) => {
        const f = smooth(phase(u, 0, 0.412)),
          b = smooth(phase(u, 0.551, 0.997))
        const x = mix(-4.178, shift, f) - (shift + 4.178) * b
        page.bend(w => {
          const q = x + length * w
          return [q, u < 0.51 ? 0 : -1.384 * smooth(phase(-q, 0.061, 2.462))]
        })
        diverter.rotation.z = mix(-0.24, 0.412, smooth(phase(u, 0.425, 0.54)))
        for (const [o, s, r, X, Y] of rolls) {
          const d = X > 0 ? x : Y ? -(shift + 4.178) * b : (shift + 4.178) * f
          o.rotation.z = (s * d) / r
        }
      },
      tag('回送辊', rolls[1][0], 0, 0, 0.239),
      tag('分流拨门', diverter, 0.713, 0, 0.173, -1),
      tag('双面通道', g, -2.788, -1.325, 0.171, -1, 1)
    )
  },
})
