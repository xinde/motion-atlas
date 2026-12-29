import {
  PI,
  TAU,
  cos,
  sin,
  sqrt,
  max,
  round,
  bench,
  post,
  bore,
  disc,
  ring,
  box,
  sector,
  group,
  turned,
  iron,
  dark,
  orange,
  brass,
  tag,
  model,
  range,
  pick,
} from '../lib/solid.js'
import { cord } from '../lib/bands.js'

export default model({
  refs: [255, 256, 257, 258, 259],
  cat: '带传动',
  facets: { motion: ['旋转 → 旋转'], purpose: ['动力传递'], scene: ['工业传动', '输送设备'] },
  title: '带轮槽型对照',
  type: '轮缘旋转 → 柔性传动',
  desc: '切换截面，再转到侧面观察。平带靠较宽的面传力，圆带则坐在弧槽或两侧斜面之间。',
  detail:
    '平带挡边可限制横向偏移，圆弧槽包住圆带，V 形槽从两侧支承圆带。图 259 还在槽内增加了沟纹。这里按几何截面示意，省略带的弹性变形。',
  english: {
    title: 'Pulley groove profiles',
    summary:
      'Compare the profiles from the side. A flat belt bears on a broad face and a round belt seats in a groove.',
    detail:
      'Flanges limit sideways drift of a flat belt. A rounded groove cradles a round belt, while a V-groove supports it on two sloping faces. Fig. 259 adds ribs inside the groove. The model compares cross sections and omits elastic deformation.',
    aliases: {
      255: 'Flanged flat pulley',
      256: 'Flat pulley',
      257: 'Round groove pulley',
      258: 'V-groove pulley',
      259: 'Ribbed V-groove',
    },
  },
  controls: [
    pick('槽型', ['平带挡边', '平滑轮缘', '圆弧槽', 'V 形槽', '带纹 V 槽']),
    range('轮缘半径', 1.197, 1.845, 0.003, 1.557),
  ],
  aliases: { 255: '挡边平带轮', 256: '平带轮', 257: '圆弧槽带轮', 258: 'V 形槽带轮', 259: '带纹 V 槽轮' },
  presets: { 256: [1, 1.557], 257: [2, 1.557], 258: [3, 1.557], 259: [4, 1.557] },
  build(g, [k, R]) {
    const h = -2.546
    bench(g, h, 6.143, 3.737)
    post(g, 0, 0, h, -1.407, 1.198)
    const wheel = group(g),
      r = R - 0.297
    const section =
      k === 0
        ? [
            [-0.816, R],
            [-0.697, R],
            [-0.697, r],
            [0.697, r],
            [0.697, R],
            [0.816, R],
          ]
        : k === 1
          ? [
              [-0.826, r],
              [0.826, r],
            ]
          : k === 2
            ? Array.from({ length: 49 }, (_, j) => {
                const x = ((j - 24) / 24) * 0.797
                return [x, R - 0.41 * sqrt(max(0, 1 - (x / 0.41) ** 2))]
              })
            : [
                [-0.812, R],
                [-0.536, R],
                [0, r - 0.216],
                [0.536, R],
                [0.812, R],
              ]
    turned(wheel, iron, 0, 0, 0, section)
    for (const i of [-1, 1]) {
      ring(wheel, dark, 0, 0, 0.858 * i, 0.433, bore, 0.179)
      ring(wheel, brass, 0, 0, 0.839 * i, r * 0.84, r * 0.796, 0.036, 0.009)
      disc(wheel, orange, 0.624, 0, 0.841 * i, 0.063, 0.059)
    }
    if (k === 4)
      for (let i = 0; i < 38; i++) {
        const a = (TAU * i) / 38
        for (const side of [-1, 1]) {
          const edge = group(wheel)
          edge.rotation.z = a
          const rib = box(edge, brass, R - 0.242, 0, 0.274 * side, 0.032, 0.057, 0.647, 0.008)
          rib.rotation.y = 0.758 * side
        }
      }
    const u = group(g),
      q = k < 2 ? r + 0.041 : k === 2 ? R - 0.409 + 0.241 : R - 0.512 + (k === 4 ? 0.337 : 0.294)
    if (k < 2) {
      sector(u, orange, 0, 0, 0, q + 0.039, q - 0.033, 0, PI, 1.208, 0.004)
      for (const i of [-1, 1]) box(u, orange, i * q, -0.981, 0, 0.072, 1.971, 1.208, 0.01)
    } else {
      const s = cord(u, orange, k === 2 ? 0.229 : 0.202, 196, 18)
      s.setPath(t =>
        t < 0.25
          ? [q, 1.971 * (4 * t - 1), 0]
          : t > 0.75
            ? [-q, -1.971 * (4 * t - 3), 0]
            : [q * cos((t - 0.25) * TAU), q * sin((t - 0.25) * TAU), 0]
      )
    }
    const marks = [-1, 1].map(i => {
      if (k < 2) return box(u, dark, i * q, -1.71, 0.61, 0.071, 0.117, 0.011, 0.005)
      const rad = k === 2 ? 0.229 : 0.202
      const band = ring(u, dark, i * q, -1.71, 0, rad + 0.017, rad + 0.005, 0.117, 0.003)
      band.rotation.x = PI / 2
      return band
    })
    return {
      move(t) {
        const f = 0.594 * sin(t)
        wheel.rotation.z = f / q
        marks.forEach((o, i) => (o.position.y = -1.163 + (i ? f : -f)))
      },
      labels: [
        tag('轮缘', wheel, R * 0.57, 0, 0.853, -1),
        tag(k < 2 ? '平带' : '圆带', u, q, -0.61, k < 2 ? 0.618 : 0.215),
      ],
      metric: '有效半径 ' + round(q, 3),
    }
  },
})
