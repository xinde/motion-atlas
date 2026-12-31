import {
  model,
  range,
  group,
  xy,
  T,
  TAU,
  slotPath,
  hole,
  plate,
  teal,
  pin,
  arm,
  orange,
  crossing,
  atan2,
  face,
  deg,
  tag,
} from '../lib/solid.js'
import { panel } from '../lib/assemblies/exhibit.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  classic: 32,
  classicTopic: 5,
  cat: '凸轮',
  facets: { motion: ['摆动 → 摆动'], purpose: ['导向与支承', '变速'], scene: ['教学演示', '机床'] },
  title: '螺线盘槽摇杆',
  type: '摆动 → 摆动',
  desc: '摇杆端销沿盘上的阿基米德螺线滑动，半径匀增，摆角却不匀增。',
  detail: '给定销在槽中的位置，用两圆交点反求盘角和摇杆角。相位控制往返进程，演示范围限制在封闭槽的两端之间。',
  tryIt: [
    '改变螺线增率，观察摇杆的两个极限位置。',
    'Change radial gain and compare the limiting angles of the rocker.',
  ],
  reading: [
    {
      label: 'Artobolevsky № 3008 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=25885023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Spiral-groove rocker',
    summary:
      'A rocking plate carries an Archimedean groove. Linear growth in radius produces nonlinear rocker motion.',
    detail:
      'The pin coordinate gives both angles by circle intersection. Phase specifies travel between the ends of a closed groove.',
    keywords: 'archimedean spiral',
  },
  keywords: '阿基米德 A3008 阿尔托博列夫斯基 Artobolevsky',
  angle: 115,
  controls: [range('螺线增率', 0.16, 0.29, 0.01, 0.23), range('摇杆长度', 2.11, 2.35, 0.01, 2.21)],
  build(g, [lead, l]) {
    panel(g, 5.86, 4.01)
    const root = group(g, -0.54, 0, 0),
      D = [2.47, 0],
      path = u => xy(0, 0, 0.65 + lead * u, u)
    const disk = group(root),
      shape = new T.Shape()
    shape.absarc(0, 0, 1.68, 0, TAU)
    shape.holes.push(
      slotPath(
        Array.from({ length: 151 }, (_, i) => path(i / 60)),
        0.091
      )
    )
    hole(shape, 0, 0, 0.086)
    plate(disk, teal, shape, 0, 0, 0.17, 0.202, 0)
    pin(root, 0, 0, 0, 0.29, 0.07)
    pin(root, ...D, 0, 0.57, 0.063)
    const rod = arm(root, orange, l, 0.464, 0.134, 0.134, {
      holes: [
        [0, 0, 0.077],
        [l, 0, 0.077],
      ],
      bush: false,
    })
    pin(rod, l, 0, -0.403, 0.082, 0.064)
    return measured(
      (t, u) => {
        const a = 0.04 + u * 2.42,
          P = crossing([0, 0], D, 0.65 + lead * a, l)
        disk.rotation.z = atan2(P[1], P[0]) - a
        face(rod, D, P)
      },
      '输出摆角',
      () => rod.rotation.z / deg,
      '°',
      tag('螺线槽盘', disk, -0.81, 0, 0.29, -1),
      tag('摇杆端销', rod, l, 0, 0.16)
    )
  },
})
