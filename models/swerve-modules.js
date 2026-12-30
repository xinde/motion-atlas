import {
  model,
  range,
  bench,
  box,
  paint,
  teal,
  hypot,
  group,
  atan2,
  iron,
  disc,
  bright,
  rodY,
  orange,
  brass,
  tag,
} from '../lib/solid.js'
import { roadWheel } from '../lib/assemblies/road.js'
import { ray, cyan } from '../lib/assemblies/optics.js'
import { rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 88,
  modern: true,
  cat: '车轮悬架',
  facets: { motion: ['空间复合运动', '旋转 → 旋转'], purpose: ['推进与操舵', '运动合成'], scene: ['机器人'] },
  title: '舵轮独立转向底盘',
  type: '空间复合运动',
  desc: '各轮独立改变朝向和滚动速度，合成指定瞬时转心。',
  detail:
    '用车体中心的平移速度加上角速度在各轮位置引起的切向速度，求出每个轮子的方向和转速。车架坐标系中，蓝线长度代表轮速。全零输入时显示驻车状态。',
  english: {
    title: 'Swerve modules',
    summary: 'Four steering modules combine translation with rotation.',
    detail:
      'Each wheel velocity is the sum of translation and the local tangential velocity about the chassis center. Blue segments show speed in body coordinates. Zero command corresponds to rest.',
  },
  keywords: '平移向量 车体角速度',
  angle: 31,
  controls: [
    range('前进速度', -1, 1, 0.1, 0.8),
    range('横向速度', -1, 1, 0.1, 0.3),
    range('车体角速度', -0.8, 0.8, 0.05, 0.45),
  ],
  stationaryWhen: ([vx, vz, omega]) => !vx && !vz && !omega,
  build(g, [speed, side, omega]) {
    bench(g, -1.174, 7.897, 6.227)
    box(g, paint, 0, 1.022, 0, 5.093, 0.179, 3.617, 0.124)
    box(g, teal, 0, 1.193, 0, 2.583, 0.208, 1.881)
    const drives = []
    for (const x of [-2.196, 2.196])
      for (const z of [-1.478, 1.478]) {
        const vx = speed + omega * z,
          vz = side - omega * x
        const length = hypot(vx, vz)
        const mount = group(g, x, -0.465, z)
        mount.rotation.y = -atan2(vz, vx)
        const wheel = roadWheel(mount, 0, 0, 0, 0.686, 0.579)
        for (const s of [-1, 1]) {
          box(mount, iron, 0, 0.445, s * 0.407, 0.233, 1.061, 0.168)
          disc(mount, bright, 0, 0, s * 0.293, 0.084, 0.112)
        }
        rodY(mount, orange, 0, 1.166, 0, 0.449, 0.413)
        rodY(g, brass, x, 0.907, z, 0.209, 0.139)
        const vector = ray(mount, cyan, 0.029)
        vector.join([0, 0.326, 0.552], [0.828 * length, 0.326, 0.552])
        drives.push({ wheel, length })
      }
    return rig(
      t => {
        drives.forEach(({ wheel, length }) => (wheel.rotation.z = (-t * length) / 0.686))
      },
      tag('独立舵轮', drives[3].wheel, 0, 0, 0.349),
      tag('车架中心', g, 0, 1.319, 0.134, -1)
    )
  },
})
