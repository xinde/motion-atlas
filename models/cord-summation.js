import {
  model,
  range,
  pin,
  place,
  slotted,
  iron,
  PI,
  disc,
  group,
  pulley,
  steel,
  orange,
  tube,
  teal,
  cos,
  sin,
  rodY,
  box,
  brass,
  deg,
  abs,
  tag,
} from '../lib/solid.js'
import { panel } from '../lib/assemblies/exhibit.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  classic: 101,
  classicTopic: 11,
  cat: '索传动',
  facets: {
    motion: ['直线 → 直线'],
    purpose: ['运动合成', '计数与测量'],
    scene: ['教学演示', '仪器仪表'],
    also: ['滑轮'],
  },
  title: '动滑轮平行量加法器',
  type: '直线 → 直线',
  desc: '两枚动滑轮的位移通过定长绳相加，末端给出总量。',
  detail: '教学模型保留两个独立输入，绳尾代替原来的卷筒读数。每个动轮影响两段绳长。',
  tryIt: ['将两输入调成同幅反相，观察绳尾。', 'Match amplitudes and oppose phases to cancel output.'],
  reading: [
    {
      label: 'Artobolevsky № 3553 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=25970023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Moving-pulley adder',
    summary: 'A fixed-length cord adds the displacements of two movable pulleys.',
    detail:
      'Two inputs stand in for the complete bank. The free end replaces the readout drum. Each pulley changes two runs.',
    keywords: '',
  },
  keywords: 'A3553 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('右输入相位', 0, 180, 1, 50, '°'), range('右输入幅值', 0.23, 0.48, 0.01, 0.36)],
  build(g, [a, b]) {
    panel(g, 5.45, 6.45)
    const r = 0.475,
      R = 0.505,
      ys = 2.35,
      cords = [],
      wheels = []
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 2 * R
      if (i % 2) pin(g, x, ys, 0, 0.726, 0.063)
      else {
        place(slotted(g, iron, 1.38, 0.146, 0.159, 0.12, 0, 1.38, 0.078, []), [x, -1.52], PI / 2)
        disc(g, iron, x, -1.63, 0.047, 0.035, 0.09)
      }
      const mount = group(g, x, ys, 0)
      if (!(i % 2)) pin(mount, 0, 0, 0.052, 0.69, 0.062)
      const disk = pulley(mount, 0, 0, 0.47, r, i % 2 ? steel : orange, 0.248, 5, 0.076, false)
      tube(
        mount,
        teal,
        Array.from({ length: 37 }, (_, k) => [
          -R * cos((k * PI) / 36),
          (i % 2 ? 1 : -1) * R * sin((k * PI) / 36),
          0.47,
        ]),
        0.027
      )
      wheels.push({ mount, disk })
    }
    for (let i = 0; i < 5; i++) cords.push(rodY(g, teal, (i - 2) * 2 * R, 0, 0.47, 0.027, 1))
    box(g, iron, -4 * R, ys, 0.249, 0.28, 0.141, 0.498)
    const end = box(g, brass, 4 * R, 0, 0.47, 0.381, 0.411, 0.388)
    return measured(
      t => {
        const u = 0.36 * sin(t),
          v = b * sin(t + a * deg),
          out = -2 * (u + v)
        const path = [ys - 0.076, -0.83 + u, ys, -0.83 + v, ys, out]
        end.position.y = out - 0.217
        cords.forEach((o, i) => {
          o.position.y = (path[i] + path[i + 1]) / 2
          o.scale.z = abs(path[i] - path[i + 1]) - 0.012
        })
        wheels.forEach(({ mount, disk }, i) => {
          mount.position.y = path[i + 1]
          disk.rotation.z = [u, -2 * u, 2 * u + v, out][i] / R
        })
      },
      '绳尾位置',
      () => end.position.y + 0.217,
      '',
      tag('第一输入轮', wheels[0].mount, 0, 0, 0.72, -1),
      tag('求和重锤', end)
    )
  },
})
