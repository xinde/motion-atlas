import {
  model,
  range,
  pick,
  bench,
  box,
  paint,
  steel,
  ball,
  brass,
  strut,
  teal,
  orange,
  iron,
  mod,
  TAU,
  phase,
  min,
  smooth,
  sin,
  PI,
  V,
  hypot,
  sqrt,
  tag,
} from '../lib/solid.js'
import { rubber, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 90,
  modern: true,
  cat: '并联机构',
  facets: {
    motion: ['空间复合运动', '曲线轨迹'],
    purpose: ['推进与操舵', '平衡与补偿'],
    scene: ['机器人'],
    also: ['连杆'],
  },
  title: '多足波步行走',
  type: '空间复合运动',
  desc: '六条独立关节腿错时抬起，比较三角步态和波步态的支撑区。',
  detail:
    '在机身坐标系中，每只足端先贴地后摆，再抬起向前回送。根据髋关节到足端的距离求解膝高，两段腿长均保持不变。蓝色与橙色标出不同支链。',
  english: {
    title: 'Phase-coupled hexapod',
    summary: 'Six two-link legs follow offset stance and swing cycles.',
    detail:
      'In body coordinates a foot moves backward on the ground, then swings forward in the air. Inverse kinematics locates the knee while preserving both link lengths. Compare a tripod gait with a traveling wave.',
  },
  keywords: '步幅 相位差 占空比',
  angle: 73,
  controls: [
    range('步幅', 0.45, 1.23, 0.02, 0.97),
    pick('相位编排', ['三角步态', '波步态'], 0),
    range('支撑占比', 0.52, 0.89, 0.01, 0.69),
  ],
  build(g, [stride, gait, stance]) {
    bench(g, -2.233, 8.631, 6.182)
    box(g, paint, 0, -0.143, 0, 4.813, 0.659, 1.413, 0.186)
    box(g, steel, 0, 0.251, 0, 3.867, 0.176, 1.224)
    const legs = []
    for (const s of [-1, 1])
      for (let i = -1; i <= 1; i++) {
        const h = [i * 1.747, -0.098, 0.824 * s]
        ball(g, brass, ...h, 0.144)
        const link = strut(g, (i + s + 1) % 2 ? teal : orange, h, [0, 0, 0], 0.108)
        const leg = strut(g, iron, h, [0, 0, 0], 0.083)
        const knee = ball(g, steel, 0, 0, 0, 0.157),
          foot = ball(g, rubber, 0, 0, 0, 0.144)
        const offset = gait ? (s < 0 ? i + 1 : 4 - i) / 6 : mod(i + (s > 0 ? 1 : 0), 2) / 2
        legs.push({ h, s, link, leg, knee, foot, offset })
      }
    return rig(
      t => {
        for (const { h, s, link, leg, knee, foot, offset } of legs) {
          const u = mod(t / TAU + offset, 1),
            p = phase(u, stance, 1)
          const x = h[0] + stride * (0.5 - min(1, u / stance) + smooth(p))
          const f = [x, -2.074 + 0.549 * sin(PI * p) ** 2, s * 2.224]
          const delta = V(...f).sub(V(...h)),
            d = delta.length(),
            H = hypot(delta.x, delta.z)
          const along = (1.416 ** 2 - 1.587 ** 2 + d * d) / (2 * d)
          const normal = V((-delta.x * delta.y) / H, H, (-delta.z * delta.y) / H).normalize()
          const q = V(...h)
            .addScaledVector(delta, along / d)
            .addScaledVector(normal, sqrt(1.416 ** 2 - along ** 2))
          knee.position.copy(q)
          foot.position.set(...f)
          const a = V(...h)
              .sub(q)
              .normalize(),
            b = V(...f)
              .sub(q)
              .normalize()
          link.join(q.clone().addScaledVector(a, 0.18).toArray(), q.clone().addScaledVector(a, 1.244).toArray())
          leg.join(q.clone().addScaledVector(b, 0.18).toArray(), q.clone().addScaledVector(b, 1.417).toArray())
        }
      },
      tag('机身', g, 0.441, 0.351, 0.117),
      tag('膝关节', legs[4].knee, 0, 0, 0.167, -1),
      tag('足端', legs[5].foot, 0, 0, 0.156, 1, 1)
    )
  },
})
