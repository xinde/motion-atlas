import {
  model,
  range,
  group,
  pin,
  steel,
  place,
  slotted,
  iron,
  PI,
  box,
  disc,
  brass,
  teal,
  sin,
  crossing,
  face,
  between,
  tag,
} from '../lib/solid.js'
import { panel } from '../lib/assemblies/exhibit.js'
import { feedSpindle, trunnion } from '../lib/assemblies/thread-drive.js'
import { smallArm } from '../lib/assemblies/gear-board.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  classic: 92,
  classicTopic: 10,
  cat: '螺旋',
  facets: { motion: ['旋转 → 直线'], purpose: ['进给'], scene: ['教学演示', '机床'] },
  title: '随动横进给刀架',
  type: '旋转 → 直线',
  desc: '丝杠使支座水平进给，连杆上的偏置销再生成横向进刀。',
  detail: '固定摇臂限制连杆方向，活动支座上的十字槽取出描点的高度分量。',
  tryIt: ['比较刀尖轨迹和丝杠轴线。', 'Compare tool path and spindle axis.'],
  reading: [
    {
      label: 'Artobolevsky № 2272 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=25399023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Traversing tool slide',
    summary: 'Screw travel carries an articulated cross-feed slide.',
    detail: 'A fixed rocker sets the angle of the link. Its offset pin drives the traveling cross slide.',
    keywords: '',
  },
  keywords: 'A2272 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('导程', 0.32, 0.51, 0.01, 0.4), range('摆杆长度', 1.36, 1.74, 0.01, 1.53)],
  build(g, [a, b]) {
    panel(g, 7.39, 4.36, 3.04)
    const axis = group(g, 0, -0.93, 0),
      spindle = feedSpindle(axis, a, false),
      F = [2.68, 0.22]
    pin(g, ...F, 0, 1.28, 0.061)
    const link = smallArm(g, 2.8, 1.008),
      rocker = smallArm(g, b, 1.19, steel),
      joint = trunnion(g, 1.088)
    pin(link, 2.8, 0, -0.071, 0.26, 0.061)
    pin(link, 1.62, 0, 0.064, 0.607, 0.061)
    const guide = group(g),
      slide = group(g)
    place(slotted(guide, iron, 2.31, 1.338, 0.153, 0.116, 0, 2.31, 0.078, []), [0, -0.48], PI / 2)
    box(guide, iron, 0, -0.76, 1.327, 0.124, 0.373, 0.119)
    disc(guide, brass, 0, -0.93, 1.142, 0.06, 0.31)
    place(slotted(slide, teal, 2.19, 1.532, 0.158, 0.104, 0.28, 2.19, 0.078, [[0, 0, 0.073]]), [0, 0])
    pin(slide, 0, 0, 1.26, 1.608, 0.061)
    return measured(
      t => {
        const x = spindle.move(1.47 * sin(t))[0],
          B = [x, -0.93],
          D = crossing(B, F, 2.8, b)
        place(joint, B)
        face(link, B, D)
        face(rocker, F, D)
        guide.position.x = x
        place(slide, [x, between(B, D, 1.62 / 2.8)[1]])
      },
      '横进给',
      () => slide.position.y,
      '',
      tag('移动螺母', joint, 0, 0, 1.18, -1),
      tag('横向刀架', slide, 2, 0, 1.62)
    )
  },
})
