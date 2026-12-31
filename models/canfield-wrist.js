import {
  model,
  range,
  bench,
  V,
  rodY,
  dark,
  group,
  teal,
  brass,
  orange,
  glass,
  cos,
  TAU,
  sin,
  ball,
  iron,
  steel,
  strut,
  deg,
  asin,
  hypot,
  atan2,
  tag,
} from '../lib/solid.js'
import { visual } from '../lib/flow.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  curiosity: 24,
  cat: '并联机构',
  facets: {
    motion: ['空间复合运动', '摆动 → 摆动'],
    purpose: ['推进与操舵', '导向与支承'],
    scene: ['机器人', '仪器仪表'],
  },
  title: '坎菲尔德并联腕',
  type: '空间复合运动',
  desc: '三组等长折臂撑住上盘。让三个肘关节落在同一中面上，平台就能绕着锥面改变指向。',
  detail:
    '每对上下支点互为中面镜像。下臂的转动平面已知，只要让肘点同时落在圆周和中面上，上臂就会自动保持等长。这里给定平台姿态后反求三组转角。',
  tryIt: [
    '先把倾角调大，再把模型转到侧面。对照半透明中面，确认三个橙色肘点始终落在它上面。',
    'Increase tilt and orbit to the side. Check all three orange elbows against the translucent bisector plane.',
  ],
  reading: [
    { label: 'A geometric approach to the Canfield joint (2021)', url: 'https://arxiv.org/abs/2105.05955' },
  ],
  english: {
    title: 'Canfield joint',
    summary: 'Three mirrored folding limbs point the upper plate around a cone.',
    detail:
      'Each upper joint mirrors a base joint in the bisector plane. Solving a circle-plane intersection places the elbows and preserves equal link lengths. The model computes limb angles from a prescribed pointing direction.',
    keywords: 'Canfield wrist|pointing mechanism',
  },
  keywords: '三支链并联腕 定向机构 镜像',
  angle: 62,
  viewDirection: [4, 6, 13],
  controls: [
    range('指向半锥角', 8, 42, 1, 31, '°'),
    range('中面高度', 1.46, 1.78, 0.01, 1.58),
    range('半臂长度', 2.41, 2.64, 0.01, 2.52),
  ],
  build(g, [tilt, height, length]) {
    bench(g, -2.875, 8.828, 8.49)
    const floor = -2.259,
      R = 1.062,
      base = V(0, floor, 0),
      Y = V(0, 1, 0)
    rodY(g, dark, 0, floor - 0.397, 0, 1.403, 0.387)
    const deck = group(g)
    rodY(deck, teal, 0, 0.319, 0, 1.425, 0.237)
    rodY(deck, brass, 0, 0.789, 0, 0.218, 0.733)
    rodY(deck, orange, 0, 1.164, 0, 0.392, 0.093)
    const sheet = visual(rodY(g, glass, 0, 0, 0, 3.998, 0.008))
    const legs = []
    for (let i = 0; i < 3; i++) {
      const radial = V(cos((TAU * i) / 3), 0, sin((TAU * i) / 3))
      const b = radial.clone().multiplyScalar(R)
      const p = base.clone().add(b)
      ball(g, iron, ...p.toArray(), 0.177)
      ball(deck, iron, ...b.toArray(), 0.177)
      const elbow = ball(g, orange, 0, 0, 0, 0.207)
      const halves = [steel, teal].map(m => strut(g, m, [0, 0, 0], [1, 0, 0], 0.07))
      legs.push({ radial, p, b, elbow, halves })
    }
    return measured(
      t => {
        const a = (tilt * deg) / 2,
          axis = V(sin(t), 0, -cos(t))
        const n = Y.clone().applyAxisAngle(axis, a)
        sheet.position.copy(base).addScaledVector(n, height)
        sheet.quaternion.setFromUnitVectors(Y, n)
        deck.position.copy(base).addScaledVector(n, 2 * height)
        deck.quaternion.setFromAxisAngle(axis, 2 * a)
        for (const { radial, p, b, elbow, halves } of legs) {
          const h = n.dot(radial),
            angle = asin((height - R * h) / (length * hypot(h, n.y))) - atan2(h, n.y)
          const q = elbow.position
            .copy(p)
            .addScaledVector(radial, length * cos(angle))
            .addScaledVector(Y, length * sin(angle))
          const top = b.clone().applyQuaternion(deck.quaternion).add(deck.position)
          ;[p, top].forEach((end, k) => {
            const e = q.clone().sub(end).normalize()
            halves[k].join(
              end.clone().addScaledVector(e, 0.194).toArray(),
              q.clone().addScaledVector(e, -0.228).toArray()
            )
          })
        }
      },
      '前肘高度',
      () => legs[1].elbow.position.y - floor,
      '',
      tag('镜像中面', sheet, -2.247, 0, 0.291, -1),
      tag('动平台', deck, 0.287, 0.451, 0.579),
      tag('肘关节', legs[1].elbow, 0, 0.164, 0, 1, 1)
    )
  },
})
