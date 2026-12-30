import {
  model,
  range,
  group,
  box,
  steel,
  deg,
  iron,
  orange,
  brass,
  bright,
  teal,
  min,
  max,
  tag,
} from '../lib/solid.js'
import { panel, frame, rig } from '../lib/assemblies/exhibit.js'
import { ribbon } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 11,
  modern: true,
  cat: '夹持',
  facets: { motion: ['直线 → 直线'], purpose: ['连接与紧固', '导向与支承'], scene: ['日用器具', '纺织与缝纫'] },
  title: '拉链导头',
  type: '直线 → 直线',
  desc: '两排链牙沿分叉导槽交错咬合，回程时逐对分离。',
  detail:
    '两排牙错开半个节距。拖动导头时，后方的牙进入中线排列，前方的布带沿两侧分开。这里放大了牙间隙，便于观察导向。',
  english: {
    title: 'Zipper slider',
    summary: 'A forked channel brings staggered rows of teeth into a single line.',
    detail:
      'The two tapes enter from opposite sides. Their teeth are offset by half a pitch, so the slider can interleave them without moving the closed section.',
  },
  keywords: '牙距 导头开角',
  angle: 76,
  controls: [range('牙距', 0.28, 0.4, 0.01, 0.34), range('导头半角', 12, 32, 1, 22, '°')],
  build(g, [pitch, spread]) {
    panel(g, 7.32, 3.819)
    const slider = group(g)
    for (const s of [-1, 1]) {
      const lip = box(slider, steel, 0.16, s * 0.805, 0.426, 1.17, 0.127, 0.184)
      lip.rotation.z = s * spread * deg * 0.57
    }
    box(slider, iron, -0.235, 0, 0.395, 0.48, 1.725, 0.135)
    box(slider, orange, 0, 0, 0.484, 0.357, 0.716, 0.118)
    frame(slider, brass, -0.652, 0, 0.633, 1.328, 0.487, 0.124, 0.196)
    const rows = [-1, 1].map(s => {
      const teeth = Array.from({ length: 16 }, (_, i) => {
        const o = group(g, (i - 7.5 + s * 0.25) * pitch, 0, 0.191)
        box(o, s === 1 ? brass : steel, 0, -s * 0.228, 0, pitch * 0.407, 0.681, 0.197, 0.025)
        box(o, bright, 0, -s * 0.482, 0, pitch * 0.449, 0.145, 0.242, 0.024)
        return o
      })
      return { s, teeth, band: ribbon(g, teal, 0.047, 0.316, 0.064, 65) }
    })
    return rig(
      (t, u) => {
        const x = (slider.position.x = 4 * u - 2)
        for (const { s, teeth, band } of rows) {
          const gap = X => s * (0.586 + Math.tan(spread * deg) * min(1.47, max(0, X - x + 0.299)))
          band.bend(v => [6.719 * (v - 0.5), gap(6.719 * (v - 0.5)) + s * 0.11])
          for (const tooth of teeth) tooth.position.y = gap(tooth.position.x)
        }
      },
      tag('导头', slider, 0, 0, 0.559),
      tag('交错链牙', rows[1].teeth[3], 0, -0.32, 0.122, -1)
    )
  },
})
