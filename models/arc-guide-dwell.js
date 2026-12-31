import {
  model,
  range,
  group,
  pin,
  arm,
  orange,
  T,
  TAU,
  slotPath,
  xy,
  PI,
  plate,
  teal,
  place,
  brass,
  disc,
  sin,
  atan2,
  cos,
  deg,
  tag,
} from '../lib/solid.js'
import { panel } from '../lib/assemblies/exhibit.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  classic: 33,
  classicTopic: 2,
  cat: '间歇',
  facets: {
    motion: ['旋转 → 间歇', '旋转 → 摆动'],
    purpose: ['分度'],
    scene: ['教学演示', '自动化'],
    also: ['连杆'],
  },
  title: '同心弧槽停歇杆',
  type: '旋转 → 间歇',
  desc: '弧槽的圆心与曲柄轴重合时，销走过半圈而摇杆保持静止。',
  detail:
    '另一半圈选取等长四杆的活动分支，槽心相对机架转动。切换点存在分支选择，演示规定的运动顺序，不模拟惯性冲击。',
  tryIt: [
    '从半圈拖到整圈，检查摇杆角是否维持不变。',
    'Scrub through the second half-turn and watch for a constant rocker angle.',
  ],
  reading: [
    {
      label: 'Artobolevsky № 1338 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=17074023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Concentric arc dwell',
    summary: 'When the slot center coincides with the crank pivot, the rocker dwells for half a turn.',
    detail:
      'The other half follows the moving branch of an equal-pair four-bar. Branch selection is prescribed at the transition. Impacts are omitted.',
    keywords: 'dwell',
  },
  keywords: '圆槽 A1338 阿尔托博列夫斯基 Artobolevsky',
  angle: 228,
  controls: [range('弧槽半径', 0.75, 1.01, 0.01, 0.9), range('支点间距', 2.12, 2.65, 0.01, 2.33)],
  build(g, [r, d]) {
    panel(g, 5.96, 5.08)
    const root = group(g, -0.63, -0.72, 0),
      A = [0, 0]
    pin(root, 0, 0, 0, 0.207, 0.06, 0)
    const crank = arm(root, orange, r, 0.134, 0.136, 0.121, {
      holes: [
        [0, 0, 0.073],
        [r, 0, 0.073],
      ],
      bush: false,
    })
    pin(crank, r, 0, -0.07, 0.361, 0.058, 0)
    const rocker = group(root, d, 0, 0)
    const shape = new T.Shape()
    shape.absarc(-d, 0, r + 0.216, 0, TAU)
    shape.holes.push(
      slotPath(
        Array.from({ length: 101 }, (_, i) => xy(-d, 0, r, (-i * PI) / 100)),
        0.079
      )
    )
    plate(rocker, teal, shape, 0, 0, 0.389, 0.178, 0)
    place(arm(rocker, brass, d, 0.567, 0.124, 0.119, { holes: [[0, 0, 0.073]], flat: true }), A, PI)
    disc(rocker, brass, -d, 0, 0.49, 0.135, 0.061)
    pin(root, d, 0, 0, 0.649, 0.061)
    return measured(
      t => {
        crank.rotation.z = t
        rocker.rotation.z = sin(t) > 0 ? 2 * atan2(-r * sin(t), d - r * cos(t)) : 0
      },
      '输出摆角',
      () => rocker.rotation.z / deg,
      '°',
      tag('弧槽圆心', rocker, -d, 0, 0.68, -1),
      tag('曲柄端销', crank, r, 0, 0.37)
    )
  },
})
