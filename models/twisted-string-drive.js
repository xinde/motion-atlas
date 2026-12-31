import {
  model,
  range,
  bench,
  rodX,
  iron,
  group,
  teal,
  brass,
  box,
  steel,
  orange,
  TAU,
  sqrt,
  mix,
  PI,
  cos,
  sin,
  tag,
} from '../lib/solid.js'
import { pillar } from '../lib/assemblies/exhibit.js'
import { cord } from '../lib/bands.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  curiosity: 19,
  cat: '索传动',
  facets: { motion: ['旋转 → 直线', '柔性变形'], purpose: ['增力', '行程调节'], scene: ['机器人', '工业传动'] },
  title: '绞绳驱动器',
  type: '旋转 → 直线',
  desc: '电机让两根绳绕在一起。绳长不变，绳束的轴向长度却越来越短。',
  detail:
    '每根绳沿螺旋线绕轴延伸。把螺旋展开，绳长、圆周方向的总路程和轴向长度恰好构成直角三角形。模型采用恒定的绳束半径，忽略弹性伸长。',
  tryIt: [
    '给绕圈数加上相同的一段增量。对比刚起步和接近满程时，滑块各走了多少。',
    'Add equal amounts of twist near the beginning and end of the stroke. Compare the slider travel for each increment.',
  ],
  reading: [
    {
      label: 'Wearable Technologies · Twisted string model (§3.1)',
      url: 'https://www.cambridge.org/core/journals/wearable-technologies/article/design-of-an-ankle-exoskeleton-with-twisted-string-actuation-for-running-assistance/530E2256F37DA3240E41EDDDCF87A88A',
    },
  ],
  english: {
    title: 'Twisted-string actuator',
    summary: 'Two constant-length strands wind together and pull a carriage inward.',
    detail:
      'Unroll either helix and the strand length becomes the hypotenuse of a right triangle. The two legs are axial span and circumferential travel. The model assumes a fixed bundle radius and inextensible strands.',
    keywords: 'TSA|twisted string|motor',
  },
  keywords: '扭线 绳索缩短 旋转直线',
  angle: 145,
  controls: [range('绳束半径', 0.1, 0.16, 0.005, 0.145), range('缠绕圈数', 1.6, 3.6, 0.05, 3.25)],
  build(g, [radius, turns]) {
    const L = 5.374,
      x = -2.341
    bench(g, -1.464, 8.516, 3.036)
    pillar(g, -3.163, -1.464, -0.497, 0, 1.127, 1.067)
    rodX(g, iron, -3.199, 0, 0, 0.489, 1.339)
    const motor = group(g, x - 0.086, 0, 0)
    rodX(motor, teal, 0, 0, 0, 0.494, 0.134)
    rodX(motor, brass, 0.075, 0.398, 0, 0.055, 0.047)
    const car = group(g)
    box(car, iron, 0.291, -0.375, 0, 0.561, 1.491, 0.983)
    box(car, teal, 0.291, -1.103, 0, 0.783, 0.104, 1.273)
    for (const s of [-1, 1]) box(g, steel, 1.652, -1.298, s * 0.458, 4.351, 0.215, 0.249)
    const cables = [0, 1].map(i => cord(g, i ? orange : steel, radius - 0.012, 180, 10))
    return measured(
      (t, u) => {
        const twist = turns * TAU * u
        const h = sqrt(L * L - (twist * radius) ** 2)
        car.position.x = x + h
        motor.rotation.x = twist
        cables.forEach((o, i) =>
          o.setPath(v => {
            const inset = 0.017 + ((radius - 0.012) * radius * twist) / L
            v = mix(inset / h, 1 - inset / h, v)
            const a = twist * (1 - v) + i * PI
            return [x + h * v, radius * cos(a), radius * sin(a)]
          })
        )
      },
      '缩短量',
      () => L - (car.position.x - x),
      '',
      tag('绞合绳束', cables[0], 0.069, 0, 0.114, -1),
      tag('移动端', car, 0.266, -0.072, 0.496),
      tag('驱动端', motor, 0, 0.33, 0.333, -1)
    )
  },
})
