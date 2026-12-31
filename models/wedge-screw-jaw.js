import {
  model,
  range,
  group,
  PI,
  steel,
  brass,
  disc,
  orange,
  polygon,
  teal,
  box,
  iron,
  arm,
  pin,
  pulley,
  TAU,
  sqrt,
  face,
  deg,
  tag,
} from '../lib/solid.js'
import { panel } from '../lib/assemblies/exhibit.js'
import { screw, nut } from '../lib/helix.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  classic: 97,
  classicTopic: 10,
  cat: '夹持',
  facets: { motion: ['旋转 → 摆动'], purpose: ['增力', '夹紧'], scene: ['教学演示', '机床'], also: ['螺旋'] },
  title: '旋压楔块摆动夹爪',
  type: '旋转 → 摆动',
  desc: '丝杆压下上楔，下楔向右推动夹爪绕固定销转动。',
  detail: '两块相同斜率的楔面保持接触，夹爪末端用滚销取力。只展示接近工件的行程。',
  tryIt: ['从正面分别看丝杆、下楔和夹爪的方向。', 'Follow the three directions of motion.'],
  reading: [
    {
      label: 'Artobolevsky № 2199 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=25316023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Screw-wedge pivot clamp',
    summary: 'A screw lowers a wedge that pushes a pivoting jaw sideways.',
    detail: 'The matched ramps move a roller on the jaw. Only the approach stroke is shown.',
    keywords: '',
  },
  keywords: 'A2199 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('导程', 0.27, 0.47, 0.01, 0.37), range('摆臂长度', 1.01, 1.34, 0.01, 1.2)],
  build(g, [a, b]) {
    panel(g, 6.12, 5.9)
    const axis = group(g, -1.74, 1.73, 0.332)
    axis.rotation.x = -PI / 2
    const bolt = screw(axis, steel, 0, 0, 0, 0.158, 0.219, a, 1.77)
    nut(axis, brass, 0, 0, 0, 0.158, 0.219, a, 0.481, { outer: 0.353, sides: 8 })
    disc(bolt, orange, 0, 0, 0.962, 0.312, 0.142)
    const top = group(g),
      bottom = group(g)
    polygon(
      top,
      orange,
      [
        [-1.941, -0.371],
        [-0.793, 0.777],
        [-0.793, 0.833],
        [-1.941, 0.833],
      ],
      0.333,
      0.593,
      [],
      0
    )
    polygon(
      bottom,
      teal,
      [
        [-2.13, -0.58],
        [-0.793, 0.757],
        [0.216, 0.757],
        [0.216, -0.91],
        [-2.13, -0.91],
      ],
      0.333,
      0.593,
      [],
      0
    )
    box(g, iron, -0.94, -1.022, 0.31, 3.09, 0.197, 0.619)
    const F = [0.376, 0.992],
      jaw = arm(g, brass, 1.231 + b, 0.833, 0.126, 0.127, {
        bush: false,
        flat: true,
        holes: [
          [0, 0, 0.071],
          [1.231, 0, 0.071],
        ],
      })
    pin(g, ...F, 0, 0.926, 0.06)
    pin(jaw, 0, 0, -0.698, 0.09, 0.06)
    pulley(jaw, 0, 0, -0.495, 0.151, steel, 0.264, 0, 0.074, false)
    return measured(
      (t, u) => {
        const s = a * 0.94 * u
        bolt.rotation.z = (-s * TAU) / a
        bolt.position.z = -s
        top.position.y = -s
        bottom.position.x = s
        const P = [F[0] + s, F[1] - sqrt(1.231 ** 2 - s * s)]
        face(jaw, P, F)
      },
      '夹爪偏角',
      () => (jaw.rotation.z - PI / 2) / deg,
      '°',
      tag('上楔', top, -1.6, 0.59, 0.643, -1),
      tag('夹紧摇臂', jaw, 1.231 + b, 0, 0.12)
    )
  },
})
