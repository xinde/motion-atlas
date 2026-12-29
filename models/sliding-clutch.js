import {
  T,
  PI,
  TAU,
  sin,
  cos,
  place,
  model,
  pick,
  range,
  bench,
  pin,
  group,
  arm,
  plate,
  sector,
  hole,
  box,
  ring,
  disc,
  bolt,
  tag,
  orange,
  iron,
  dark,
  bright,
  steel,
  brass,
  paint,
  belt,
} from '../lib/solid.js'
import { lateral } from '../lib/bevel.js'

export default model({
  refs: [47, 48, 52],
  cat: '离合',
  facets: {
    motion: ['旋转 → 旋转', '触发 → 启停'],
    purpose: ['离合', '动力传递'],
    scene: ['机床', '工业传动'],
  },
  title: '滑移离合器',
  type: '轴向滑移 → 接合传动',
  desc: '转动输入轴，沿轴移动右盘，让左盘把转矩传给右盘。分离之后，输出轴停下。',
  detail:
    '比较摩擦片贴合、端面牙嵌合和销钉入孔三种方式。保持分离时，可以转到轴端观察齿和孔的位置。切到接合时，模型先将两端的相位对正，省略同步和冲击过程。',
  english: {
    title: 'Sliding clutch',
    summary:
      'Slide the right disc along the shaft to take torque from the left disc. Disengage it to stop the output.',
    detail:
      'Compare friction faces, interlocking dogs and pins that enter matching holes. Look along the shaft with the clutch open to inspect the teeth and holes. On engagement the model aligns the two halves first, omitting synchronization and impact.',
    aliases: { 47: 'Friction clutch', 48: 'Dog clutch', 52: 'Pin clutch' },
  },
  controls: [
    pick('接合方式', ['摩擦片', '牙嵌', '插销']),
    pick('状态', ['分离', '接合'], 1),
    range('盘半径', 0.862, 1.389, 0.001, 1.167),
  ],
  presets: { 48: [1, 0, 1.167], 52: [2, 0, 1.167] },
  aliases: { 47: '摩擦离合器', 48: '牙嵌离合器', 52: '插销离合器' },
  build(g, [k, engaged, R]) {
    const h = -1.911,
      D = (k ? 0.449 : 0.138) + (engaged ? 0 : 0.713)
    bench(g, h, 7.481, 3.424)
    const frame = lateral(g)
    for (const x of [-2.821, 2.881]) {
      box(g, dark, x, h / 2 - 0.128, 0, 0.421, -h - 0.256, 0.688)
      ring(frame, iron, 0, 0, x, 0.426, 0.205, 0.527, 0.021)
      bolt(g, x, -0.932, 0.35, 0.119)
    }
    const input = group(frame, 0, 0, -0.541),
      output = group(frame, 0, 0, -0.541 + D)
    disc(input, bright, 0, 0, -1.613, 0.184, 2.807)
    disc(output, bright, 0, 0, 2.027 - D * 0.438, 0.184, 3.581 - D * 0.876)
    for (const [p, i] of [
      [input, -1],
      [output, 1],
    ]) {
      const m = i < 0 ? orange : iron
      const s = new T.Shape()
      s.absarc(0, 0, R, 0, TAU)
      if (k === 2 && i > 0)
        for (let j = 0; j < 3; j++) hole(s, 0.67 * R * cos((j * TAU) / 3), 0.67 * R * sin((j * TAU) / 3), 0.163)
      plate(p, m, s, 0, 0, 0.128 * i, 0.254, 0.02)
      disc(p, m, 0, 0, 0.386 * i, 0.397, 0.299)
      disc(p, i < 0 ? dark : brass, 0.514 * R, 0, 0.261 * i, 0.071, 0.018)
      if (k === 0) ring(p, belt, 0, 0, -i * 0.031, R * 0.955, R * 0.568, 0.068, 0.009)
      if (k === 1)
        for (let j = 0; j < 6; j++) {
          const a = (j * TAU) / 6 + (i > 0 ? PI / 6 : 0)
          sector(p, m, 0, 0, -i * 0.161, R * 0.928, R * 0.575, a - 0.229, a + 0.229, 0.328, 0.012)
        }
      if (k === 2 && i < 0)
        for (let j = 0; j < 3; j++)
          disc(p, steel, 0.67 * R * cos((j * TAU) / 3), 0.67 * R * sin((j * TAU) / 3), 0.39, 0.129, 0.801)
    }
    for (const s of [1, -1]) disc(output, steel, 0, 0, 0.659 + 0.124 * s, 0.526, 0.069)
    disc(output, iron, 0, 0, 0.668, 0.388, 0.423)
    ring(frame, brass, 0, 0, -0.541 + D + 0.659, 0.594, 0.408, 0.13, 0.013)
    const X = -0.541 + D + 0.659
    box(g, brass, X, -1.012, 0, 0.137, 0.981, 0.191)
    box(g, paint, 1.07, -1.703, 0, 2.521, 0.416, 0.512)
    const handle = arm(g, steel, 1.213, 0.389, 0.148, 0.128, { bush: false })
    place(handle, [0.897, -1.682], engaged ? 0.189 : 0.62)
    pin(g, 0.897, -1.682, 0.249, 0.483)
    disc(handle, orange, 1.213, 0, 0, 0.195, 0.29)
    return {
      move(t) {
        input.rotation.z = t
        output.rotation.z = engaged ? t : 0
      },
      labels: [tag('输入盘', input, 0.819 * R, 0, -0.266, -1), tag('滑动套', output, 0, 0, 0.724)],
      metric: engaged ? '已接合 · 同步转动' : '已分离 · 输出静止',
    }
  },
})
