import {
  model,
  range,
  bench,
  rodY,
  paint,
  group,
  teal,
  steel,
  box,
  orange,
  TAU,
  cos,
  sin,
  V,
  ball,
  brass,
  bright,
  strut,
  iron,
  deg,
  tag,
} from '../lib/solid.js'
import { washerY, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 82,
  modern: true,
  cat: '并联机构',
  facets: { motion: ['空间复合运动', '直线 → 直线'], purpose: ['导向与支承', '升降'], scene: ['机器人'] },
  title: '六支腿并联平台',
  type: '空间复合运动',
  desc: '六个伸缩支腿按目标位姿改变长度，同时控制平移与倾斜。',
  detail:
    '根据台面中心和朝向分别求出每个上球铰的空间坐标。两铰点的距离直接给出该支腿长度。改变俯仰角时，对侧支腿一伸一缩，平台仍由同一平面承载。',
  english: {
    title: 'Stewart platform',
    summary: 'Six independently extending legs set the pose of one rigid platform.',
    detail:
      'Each upper ball joint is transformed with the deck. Its distance from the corresponding base joint sets the required actuator length, including during simultaneous translation and tilt.',
  },
  keywords: '平台高度 俯仰角',
  angle: 109,
  controls: [
    range('平台高度', 2.59, 3.61, 0.02, 3.01),
    range('俯仰角', 5, 21, 1, 15, '°'),
    range('横向偏移', 0, 0.6, 0.02, 0.32),
  ],
  build(g, [height, pitch, slide]) {
    bench(g, -2.376, 6.916, 5.941)
    rodY(g, paint, 0, -2.172, 0, 2.462, 0.336)
    const deck = group(g)
    rodY(deck, teal, 0, 0.197, 0, 1.832, 0.163)
    washerY(deck, steel, 0, 0.289, 0, 1.749, 1.618, 0.027)
    box(deck, orange, 0, 0.307, 0, 2.472, 0.063, 0.187)
    const legs = []
    for (let i = 0; i < 6; i++) {
      const s = i % 2 ? -1 : 1,
        a = (TAU * i) / 6
      const p = [2.174 * cos(a + 0.324 * s), -1.877, 2.174 * sin(a + 0.324 * s)]
      const q = V(1.543 * cos(a - 0.317 * s), 0, 1.543 * sin(a - 0.317 * s))
      ball(g, brass, ...p, 0.131)
      ball(deck, bright, ...q.toArray(), 0.129)
      const ram = strut(g, i % 2 ? iron : orange, p, q.toArray(), 0.102)
      const rod = strut(g, steel, p, q.toArray(), 0.061)
      legs.push({ p, q, ram, rod })
    }
    return rig(
      t => {
        deck.position.set(slide * cos(t), height - 1.877 + 0.223 * sin(2 * t), 0.296 * sin(t))
        deck.rotation.set(pitch * deg * sin(t), 0.13 * sin(2 * t), pitch * deg * 0.62 * cos(t))
        for (const { p, q, ram, rod } of legs) {
          const end = q.clone().applyQuaternion(deck.quaternion).add(deck.position)
          const axis = end
            .clone()
            .sub(V(...p))
            .normalize()
          const at = d =>
            axis
              .clone()
              .multiplyScalar(d)
              .add(V(...p))
              .toArray()
          ram.join(at(0.143), at(1.637))
          rod.join(at(1.651), end.addScaledVector(axis, -0.147).toArray())
        }
      },
      tag('动平台', deck, 1, 0.342, 0.339),
      tag('伸缩缸', legs[2].ram, 0, 0, 0.131, -1),
      tag('上球铰', deck, -1.1, 0, 0.883, -1)
    )
  },
})
