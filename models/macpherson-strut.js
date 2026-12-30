import {
  model,
  range,
  bench,
  tan,
  deg,
  box,
  iron,
  disc,
  steel,
  teal,
  group,
  orange,
  rodX,
  PI,
  brass,
  dark,
  rodY,
  strut,
  coil,
  bright,
  sin,
  xy,
  angle,
  place,
  tag,
} from '../lib/solid.js'
import { pillar, blade, rig } from '../lib/assemblies/exhibit.js'
import { roadWheel } from '../lib/assemblies/road.js'

export default model({
  refs: [],
  project: 61,
  modern: true,
  cat: '车轮悬架',
  facets: { motion: ['摆动 → 摆动', '直线 → 直线'], purpose: ['导向与支承', '减振与缓冲'], scene: ['汽车'] },
  title: '麦弗逊悬架',
  type: '摆动 → 摆动',
  desc: '下摆臂和可伸缩支柱共同定位转向节，车轮跳动时外倾角变化。',
  detail:
    '下球头沿摆臂端点的圆弧运动。上支点固定，减振支柱的长度和倾角由两点连线决定。轮架与支柱保持固定夹角，观察轮胎随行程产生的外倾变化。',
  english: {
    title: 'MacPherson strut',
    summary: 'A lower arm and a sliding strut locate the upright.',
    detail:
      'The lower joint follows the arc of the control arm. The fixed strut top determines the instantaneous strut length and angle. The rigidly attached hub follows its changing inclination.',
  },
  keywords: '支柱倾角 下臂长度',
  angle: 63,
  controls: [range('支柱安装角', 9, 22, 1, 15, '°'), range('下臂长度', 2.01, 2.69, 0.02, 2.37)],
  build(g, [tilt, len]) {
    bench(g, -2.684, 7.725, 4.157)
    const x = -1.81,
      y = -0.966
    const top = [x + len - 3.179 * tan(tilt * deg), 2.213]
    pillar(g, x, -2.684, 2.297, -0.842, 0.481, 0.496)
    box(g, iron, (x + top[0]) / 2, top[1], -0.84, top[0] - x + 0.468, 0.206, 0.487)
    for (const [a, b] of [[x, y], top]) disc(g, steel, a, b, -0.383, 0.163, 0.489)
    const lower = blade(g, teal, x, y, 0, len, 0.328, 0.223, false)
    const knuckle = group(g)
    disc(knuckle, iron, 0, 0, 0.238, 0.213, 0.167)
    box(knuckle, orange, 0, 0.579, 0.281, 0.308, 1.079, 0.268)
    const wheel = group(knuckle, 0, 0.703, 0.283)
    wheel.rotation.z = -tilt * deg
    rodX(wheel, iron, 0.467, 0, 0, 0.17, 0.807)
    roadWheel(wheel, 1.112, 0, 0, 1.172, 0.701).rotation.y = PI / 2
    const strutBase = group(g, ...top, 0.234)
    disc(strutBase, brass, 0, 0, -0.298, 0.156, 0.18)
    disc(strutBase, dark, 0, 0, 0, 0.217, 0.374)
    rodY(knuckle, iron, 0, 1.143, 0.281, 0.425, 0.102)
    const cup = group(g, ...top, 0.281)
    rodY(cup, iron, 0, 0, 0, 0.417, 0.092)
    const shaft = strut(g, steel, [0, 0, 0], [0, 1, 0], 0.107)
    const spring = coil(g, bright, [0, 0, 0], [0, 1, 0], 0.342, 0.017, 8)
    return rig(
      t => {
        lower.rotation.z = 0.265 * sin(t)
        const p = xy(x, y, len, lower.rotation.z),
          a = angle(p, top)
        place(knuckle, p, a - PI / 2)
        const start = xy(...p, 1.245, a),
          end = xy(...top, -0.403, a)
        place(cup, xy(...top, -0.293, a), a - PI / 2)
        shaft.join([...start, 0.281], [...end, 0.281])
        spring.join([...start, 0.281], [...end, 0.281])
      },
      tag('伸缩支柱', shaft, 0, 0.278, 0.113),
      tag('下摆臂', lower, 0.65, 0, 0.119, -1),
      tag('转向节', knuckle, 0.42, 0.786, 0.357)
    )
  },
})
