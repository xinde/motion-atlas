import {
  model,
  range,
  group,
  steel,
  box,
  iron,
  orange,
  arm,
  teal,
  pin,
  sin,
  xy,
  PI,
  crossing,
  face,
  deg,
  tag,
} from '../lib/solid.js'
import { panel } from '../lib/assemblies/exhibit.js'
import { linearActuator } from '../lib/assemblies/cutaway.js'
import { rack, gear } from '../lib/gears.js'
import { smallArm } from '../lib/assemblies/gear-board.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  classic: 105,
  classicTopic: 12,
  cat: '夹持',
  facets: {
    motion: ['流体 → 机械运动', '直线 → 摆动'],
    purpose: ['夹紧', '增力'],
    scene: ['教学演示', '机床'],
    also: ['齿轮'],
  },
  title: '齿条活塞联动压臂',
  type: '流体 → 机械运动',
  desc: '活塞推动齿条，齿轮曲柄通过连杆转动压臂。',
  detail: '按齿条节线计算转角，固定支点处将运动折回。忽略油路和工件变形。',
  tryIt: ['增大活塞行程，比较钳端摆角。', 'Increase stroke and compare travel at the clamp.'],
  reading: [
    {
      label: 'Artobolevsky № 4022 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=26713023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Rack-piston clamp',
    summary: 'A cylinder drives a pinion and a linked clamp lever.',
    detail:
      'Rack pitch fixes pinion angle. The rocker folds the motion back. Oil circuit and stock compliance are omitted.',
    keywords: '',
  },
  keywords: 'A4022 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('活塞行程', 0.52, 1.06, 0.01, 0.84), range('压臂半径', 1.15, 1.47, 0.01, 1.31)],
  build(g, [a, b]) {
    panel(g, 8.83, 4.89, 3.05)
    const root = group(g, 0.823, -0.27, 0),
      A = [0, 0.66],
      D = [2.3, 0.26],
      cylinder = linearActuator(root, -3.314, -0.166)
    const bar = rack(root, 0, 0, 0.425, 16, 0.066, steel, 0.293, 0.244)
    box(root, iron, 0, -0.424, 0.301, 3.91, 0.163, 0.59)
    const wheel = gear(root, ...A, 0.425, 20, 0.066, orange, { h: 0.078, d: 0.273, detail: false }),
      crank = smallArm(root, 0.522, 0.714),
      link = smallArm(root, 2.214, 0.921, steel)
    const jaw = arm(root, teal, b + 0.84, 1.139, 0.139, 0.139, {
      bush: false,
      flat: true,
      holes: [
        [0, 0, 0.073],
        [b, 0, 0.073],
      ],
    })
    pin(root, ...A, 0, 0.809, 0.063)
    pin(root, ...D, 0, 1.225, 0.063)
    pin(crank, 0.522, 0, -0.07, 0.301, 0.06)
    pin(jaw, 0, 0, -0.307, 0.092, 0.061)
    return measured(
      t => {
        const u = 0.5 * a * sin(t),
          B = xy(...A, 0.522, PI / 2 + u / 0.66),
          C = crossing(B, D, 2.214, b)
        cylinder.move(u)
        bar.position.x = u
        wheel.rotation.z = u / 0.66
        face(crank, A, B)
        face(link, B, C)
        face(jaw, C, D)
      },
      '压臂角度',
      () => jaw.rotation.z / deg,
      '°',
      tag('液压活塞', cylinder.body, 0, 0.1, 0.11, -1),
      tag('夹紧摇臂', jaw, b + 0.84, 0, 0.12)
    )
  },
})
