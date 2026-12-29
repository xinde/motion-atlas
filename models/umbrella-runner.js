import {
  TAU,
  PI,
  sin,
  cos,
  deg,
  acos,
  group,
  rodY,
  ring,
  disc,
  ball,
  arm,
  pin,
  tag,
  bench,
  model,
  range,
  round,
  orange,
  paint,
  steel,
  iron,
  dark,
  brass,
  black,
} from '../lib/solid.js'
const apex = 2.19,
  offset = 0.401,
  joint = 1.59,
  length = 3.36
// Equal rib and stretcher segments form an isosceles triangle. The moving
// hinge is always halfway down the separation between the two hubs.
export function umbrellaPose(limit, t) {
  const d = joint * ((1 + cos(t)) * cos(13 * deg) + (1 - cos(t)) * cos(limit * deg))
  const tilt = acos(d / (2 * joint))
  return { d, tilt, x: offset + joint * sin(tilt), y: apex - d / 2 }
}
function collar(parent, y, m) {
  const g = group(parent, 0, y)
  ring(g, m, 0, 0, 0, 0.258, 0.107, 0.258).rotation.x = -PI / 2
  for (const sign of [-1, 1]) ring(g, iron, 0, sign * 0.14, 0, 0.245, 0.109, 0.024, 0.006).rotation.x = -PI / 2
  return g
}
function fork(parent, a, z) {
  const g = group(parent)
  g.rotation.y = a
  arm(g, iron, offset - 0.19, z, 0.072, 0.06, {
    holes: [[offset - 0.19, 0, 0.043]],
    flat: true,
    bush: false,
  }).position.x = 0.19
  pin(g, offset, 0, -0.055, 0.143, 0.036, 0)
}
export default model({
  refs: [],
  legacy: 14,
  modern: true,
  cat: '连杆',
  facets: { motion: ['直线 → 摆动', '空间复合运动'], purpose: ['运动合成', '行程调节'], scene: ['日用器具'] },
  title: '雨伞滑套撑骨',
  type: '滑套上移 → 伞骨张开',
  desc: '向上推橙色滑套，所有撑杆同时顶开伞骨。转到俯视图，观察各根伞骨如何同步展开。',
  detail:
    '一根撑杆、上段伞骨和中棒构成可变三角形。撑杆与上段伞骨等长，外铰点的高度始终在上下巢之间的中点。调大最大张角，滑套要移动得更远。这里省去伞布和锁扣，便于看清铰点。',
  english: {
    title: 'Umbrella frame',
    summary: 'The orange runner lifts every stretcher together. Look down the shaft to see the ribs fan out.',
    detail:
      'Each stretcher and the inner part of a rib form an isosceles triangle with the shaft. Their joint stays halfway between the two hubs in height. A wider opening needs a longer stroke. Fabric and the latch are omitted to expose the joints.',
    keywords: 'umbrella ribs|canopy|runner|stretcher',
  },
  keywords: '折伞 雨具 伞柄 伞架 枢轴 收伞 滑环 撑开 现代生活',
  angle: 128,
  controls: [range('伞骨数量', 5, 10, 1, 8, ' 根'), range('最大张角', 54, 78, 1, 73, '°')],
  build(g, [n, limit]) {
    const floor = -2.34
    bench(g, floor, 4.65, 3.32)
    rodY(g, steel, 0, 0.1, 0, 0.092, 4.61)
    rodY(g, paint, 0, -1.86, 0, 0.205, 0.96)
    for (let i = 0; i < 7; i++) rodY(g, black, 0, -2.2 + i * 0.113, 0, 0.217, 0.045)
    rodY(g, brass, 0, -1.383, 0, 0.215, 0.058)
    rodY(g, dark, 0, floor + 0.058, 0, 0.36, 0.116)
    const crown = collar(g, apex, dark),
      runner = collar(g, 0, orange)
    rodY(g, brass, 0, 2.382, 0, 0.137, 0.086)
    ball(g, dark, 0, 2.435, 0, 0.111)
    ring(runner, orange, 0, -0.285, 0, 0.193, 0.109, 0.267).rotation.x = PI / 2
    ring(runner, black, 0, -0.402, 0, 0.204, 0.109, 0.045).rotation.x = PI / 2
    const ribs = [],
      stays = []
    for (let i = 0; i < n; i++) {
      const a = (TAU * i) / n - 0.32
      fork(crown, a, 0.106)
      fork(runner, a, 0)
      const plane = group(g)
      plane.rotation.y = a
      const rib = arm(plane, i % 2 ? dark : paint, length, 0, 0.079, 0.08, {
        flat: true,
        bush: false,
        holes: [
          [0, 0, 0.043],
          [joint, 0, 0.043],
        ],
      })
      rib.position.set(offset, apex, 0)
      ball(rib, orange, length, 0, 0, 0.087)
      pin(rib, joint, 0, -0.055, 0.14, 0.036, 0)
      disc(rib, brass, joint, 0, 0.149, 0.058, 0.019, 18)
      const stay = arm(plane, i % 2 ? steel : orange, joint, 0.086, 0.073, 0.062, {
        flat: true,
        bush: false,
        holes: [
          [0, 0, 0.043],
          [joint, 0, 0.043],
        ],
      })
      stays.push(stay)
      ribs.push(rib)
    }
    return {
      move(t) {
        const { d, tilt } = umbrellaPose(limit, t)
        runner.position.y = apex - d
        for (let i = 0; i < n; i++) {
          ribs[i].rotation.z = tilt - PI / 2
          stays[i].position.set(offset, apex - d, 0.086)
          stays[i].rotation.z = PI / 2 - tilt
        }
      },
      labels: [
        tag('下巢滑套', runner, 0, -0.18, 0.17, -1, 1),
        tag('长伞骨', ribs[0], 2.71, 0, 0.04),
        tag('撑杆', stays[Math.floor(n / 2)], 1.06, 0, 0.013, -1, -1),
      ],
      metric: '展开直径 ' + round(2 * (offset + length * sin(limit * deg))),
    }
  },
})
