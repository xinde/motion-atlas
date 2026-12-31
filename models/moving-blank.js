import {
  model,
  range,
  group,
  pin,
  disc,
  teal,
  brass,
  place,
  slotted,
  steel,
  iron,
  box,
  bright,
  sin,
  tag,
} from '../lib/solid.js'
import { panel } from '../lib/assemblies/exhibit.js'
import { gearRow, smallArm } from '../lib/assemblies/gear-board.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  classic: 77,
  classicTopic: 8,
  cat: '加工',
  facets: { motion: ['曲线轨迹'], purpose: ['切削与成形'], scene: ['教学演示', '机床'], also: ['齿轮'] },
  title: '反转升降槽坯',
  type: '曲线轨迹',
  desc: '固定刀位，让一对啮合轮随坯料整体升降。',
  detail: '左曲柄端销受水平槽约束，右侧坯料随齿轮反转。用悬置指针表示刀位，不模拟切削。',
  tryIt: ['从正面看刀位相对坯料的运动。', 'Look straight at the pointer as the blank moves.'],
  reading: [
    {
      label: 'Artobolevsky № 2572 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=19198023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Translating cam blank',
    summary: 'A gear pair lifts the blank past a fixed tool.',
    detail:
      'The left crank runs in a horizontal slot. A pointer marks the tool position above the counter-rotating blank. Cutting is omitted.',
    keywords: '',
  },
  keywords: 'A2572 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('升降半程', 0.33, 0.63, 0.01, 0.49), range('刀具偏距', 0.45, 0.73, 0.01, 0.59)],
  build(g, [a, b]) {
    panel(g, 5.23, 4.32)
    const stage = group(g),
      train = gearRow(stage, [-1, 0], [36, 36], 1 / 18)
    const [input, out] = train.gears,
      crank = smallArm(input, a, 0.247)
    pin(crank, a, 0, -0.06, 0.358, 0.061)
    disc(out, teal, 0, 0, 0.208, 0.95, 0.163)
    disc(out, brass, 0.7, 0, 0.296, 0.056, 0.012)
    place(slotted(g, steel, 1.76, 0.62, 0.162, 0.12, 0, 1.76, 0.081, []), [-1.88, 0])
    disc(g, iron, -2.305, 0, 0.306, 0.069, 0.61)
    box(g, iron, -2.09, 0, 0.62, 0.335, 0.146, 0.114)
    box(stage, iron, 0, 0, 0.027, 4.39, 0.18, 0.044)
    for (const s of [-1, 1]) {
      box(g, steel, s * 2.284, 0, 0.095, 0.148, 3.41, 0.188)
    }
    box(g, brass, 1 + b, 1.07, 0.675, 0.129, 2.04, 0.108)
    disc(g, iron, 1 + b, 1.967, 0.319, 0.07, 0.639)
    disc(g, bright, 1 + b, 0, 0.525, 0.062, 0.163)
    return measured(
      t => {
        train.move(t)
        stage.position.y = -a * sin(t)
      },
      '坯料升降',
      () => stage.position.y,
      '',
      tag('水平限位槽', g, -1, 0, 0.76, -1),
      tag('刀具指针', g, 1 + b, 0, 0.64)
    )
  },
})
