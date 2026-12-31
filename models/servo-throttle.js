import {
  model,
  range,
  steel,
  pin,
  group,
  disc,
  orange,
  box,
  teal,
  brass,
  sin,
  crossing,
  place,
  face,
  deg,
  tag,
} from '../lib/solid.js'
import { panel } from '../lib/assemblies/exhibit.js'
import { linearActuator } from '../lib/assemblies/cutaway.js'
import { smallArm } from '../lib/assemblies/gear-board.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  classic: 107,
  classicTopic: 12,
  cat: '阀门',
  facets: {
    motion: ['流体 → 机械运动', '直线 → 摆动'],
    purpose: ['调速与稳速', '配气与控流'],
    scene: ['教学演示', '发动机'],
    also: ['连杆'],
  },
  title: '压力随动节流摇臂',
  type: '流体 → 机械运动',
  desc: '动力缸经一根连杆调节气道蝶板的角度。',
  detail: '演示调节器的执行级。将压力反馈简化成活塞的给定位移，蓝色气道只表示安装边界。',
  tryIt: ['观察阀臂接近哪一端时角度变化较快。', 'Which end gives a larger angular change?'],
  reading: [
    {
      label: 'Artobolevsky № 4111 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=26802023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Pressure-following throttle',
    summary: 'A servo piston positions a throttle plate through a link.',
    detail:
      'The actuator stage uses prescribed piston travel in place of pressure feedback. The duct shows installation limits.',
    keywords: '',
  },
  keywords: 'A4111 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('活塞半程', 0.23, 0.51, 0.01, 0.42), range('阀臂长度', 0.94, 1.31, 0.01, 1.13)],
  build(g, [a, b]) {
    panel(g, 7.19, 3.92)
    const cylinder = linearActuator(g, -2.34, -0.734)
    const D = [1.61, -0.21],
      arm1 = smallArm(g, b, 0.781),
      rod = smallArm(g, 2.38, 0.977, steel)
    pin(g, ...D, 0, 0.862, 0.06)
    pin(arm1, b, 0, -0.069, 0.279, 0.06)
    const stud = group(g)
    disc(stud, orange, 0, 0, 0.432, 0.151, 0.231)
    pin(stud, 0, 0, 0.554, 1.068, 0.06)
    for (const s of [-1, 1]) box(g, teal, D[0], D[1] + 1.08 * s, 0.253, 3.24, 0.119, 0.506)
    const flap = group(g, ...D, 0.248)
    for (const s of [-1, 1]) box(flap, brass, s * 0.524, 0, 0, 0.877, 0.134, 0.307)
    return measured(
      t => {
        const v = a * sin(t),
          P = [-0.55 + v, -0.734],
          C = crossing(P, D, 2.38, b)
        cylinder.move(v)
        place(stud, P)
        face(arm1, D, C)
        face(rod, P, C)
        flap.rotation.z = arm1.rotation.z - 0.66
      },
      '蝶板角度',
      () => flap.rotation.z / deg,
      '°',
      tag('动力活塞', cylinder.body, 0, 0.09, 0.11, -1),
      tag('节流蝶板', flap, 0.8, 0, 0.16)
    )
  },
})
