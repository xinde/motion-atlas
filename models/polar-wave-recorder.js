import {
  model,
  range,
  group,
  ring,
  teal,
  tube,
  brass,
  TAU,
  xy,
  cos,
  pin,
  place,
  slotted,
  steel,
  PI,
  box,
  orange,
  iron,
  disc,
  bright,
  rodX,
  tag,
} from '../lib/solid.js'
import { panel } from '../lib/assemblies/exhibit.js'
import { gearRow, smallArm } from '../lib/assemblies/gear-board.js'
import { visual } from '../lib/flow.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  classic: 76,
  classicTopic: 8,
  cat: '齿轮',
  facets: { motion: ['曲线轨迹'], purpose: ['轨迹绘制'], scene: ['教学演示', '测绘制图'], also: ['连杆'] },
  title: '齿轮极坐标波纹仪',
  type: '曲线轨迹',
  desc: '横轭带动笔尖，减速齿轮带着记录盘一起转。',
  detail: '中间惰轮让两端同向，记录盘每转一圈，笔尖完成三次径向往复。',
  tryIt: ['转满三圈观察盘上轨迹。', 'Follow a mark for three input revolutions.'],
  reading: [
    {
      label: 'Artobolevsky № 2468 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=19062023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Geared polar recorder',
    summary: 'A crosshead writes onto a geared recording disc.',
    detail: 'An idler preserves direction. The pen makes three radial strokes per disc revolution.',
    keywords: '',
  },
  keywords: 'A2468 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('偏心幅值', 0.21, 0.4, 0.01, 0.33), range('记录基径', 0.65, 0.81, 0.01, 0.74)],
  build(g, [a, b]) {
    panel(g, 6.42, 3.56)
    const train = gearRow(g, [-2.01, 0], [18, 24, 54], 0.05),
      [first, , last] = train.gears
    const disk = group(last, 0, 0, 0.21)
    ring(disk, teal, 0, 0, 0, 1.27, 0.083, 0.19, 0.007)
    visual(
      tube(
        disk,
        brass,
        Array.from({ length: 181 }, (_, i) => {
          const u = (i * TAU) / 180
          return [...xy(0, 0, -b + a * cos(3 * u), -u), 0.098]
        }),
        0.015
      )
    )
    const crank = smallArm(first, a, 0.25)
    pin(crank, a, 0, -0.067, 0.346, 0.061)
    const yoke = group(g, -2.01, 0, 0)
    place(slotted(yoke, steel, 1.42, 0.597, 0.139, 0.106, 0, 1.42, 0.076, []), [0, -0.71], PI / 2)
    box(yoke, orange, (3 - b) / 2, 0, 0.904, 3 - b + 0.15, 0.152, 0.127)
    box(yoke, iron, 0, 0.691, 0.747, 0.166, 0.133, 0.193)
    box(yoke, orange, 0, 0.35, 0.904, 0.155, 0.76, 0.127)
    disc(yoke, bright, 3 - b, 0, 0.645, 0.049, 0.389)
    rodX(g, bright, -2.01, -0.961, 0.599, 0.064, 1.53)
    for (const s of [-1, 1]) box(g, iron, -2.01 + 0.8 * s, -0.961, 0.337, 0.11, 0.147, 0.674)
    ring(yoke, brass, 0, -0.961, 0.599, 0.137, 0.075, 0.261, 0.004).rotation.y = PI / 2
    return measured(
      t => {
        train.move(t)
        yoke.position.x = -2.01 + a * cos(t)
      },
      '描笔半径',
      () => b - 2.01 - yoke.position.x,
      '',
      tag('横轭', yoke, 0, 0.42, 0.91, -1),
      tag('记录盘', disk, 0.75, 0, 0.104)
    )
  },
})
