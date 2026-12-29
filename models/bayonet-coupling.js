import {
  PI,
  TAU,
  deg,
  cos,
  acos,
  clamp,
  smooth,
  group,
  bench,
  ring,
  sector,
  rodY,
  model,
  range,
  tag,
  iron,
  dark,
  bright,
  orange,
  brass,
} from '../lib/solid.js'
import { gearbox } from '../lib/bevel.js'

export default model({
  refs: [245],
  cat: '联轴器',
  facets: {
    motion: ['直线 → 旋转', '触发 → 启停'],
    purpose: ['连接与紧固', '锁定与释放'],
    scene: ['管道系统', '手动工具'],
  },
  title: '卡口接头',
  type: '轴向推入 → 转动锁定',
  desc: '圆销先沿直槽落下，再进入横槽。锁定后，直接往上拉也不能脱开。',
  detail:
    '观察橙色套筒和前面的销。进度条依次演示插入、旋转、解锁和拔出。改变横槽角度，可以看到旋转行程随之改变。',
  english: {
    title: 'Bayonet coupling',
    summary:
      'The pin first slides down a straight slot, then turns into a cross slot. A straight pull can no longer release it.',
    detail:
      'Watch the orange sleeve and the pin at the front. The phase slider takes you through insertion, rotation, unlocking and withdrawal. Change the angle of the cross slot to vary the turn needed to lock the joint.',
  },
  controls: [range('锁定角', 26, 87, 1, 56, '°'), range('插入深度', 0.719, 1.653, 0.001, 1.211)],
  angle: 129,
  detachedAt: t => acos(cos(t)) / PI < 0.313,
  build(g, [a, d]) {
    const h = -2.418,
      u = a * deg,
      A = -PI / 2
    bench(g, h, 4.531, 3.754)
    const frame = gearbox(g),
      p = group(frame)
    ring(frame, iron, 0, 0, (h - d - 0.153) / 2, 1.069, 0.854, -h - d - 0.153, 0.019)
    ring(frame, dark, 0, 0, h + 0.18, 1.421, 0.728, 0.36)
    sector(frame, iron, 0, 0, -d, 1.069, 0.854, A + u + 0.172, A + TAU - 0.172, 0.307, 0)
    sector(frame, iron, 0, 0, (-d + 0.153) / 2, 1.069, 0.854, A + 0.169, A + TAU - 0.169, d - 0.153, 0)
    ring(p, orange, 0, 0, 1.104, 0.821, 0.652, 2.683, 0.032)
    ring(p, dark, 0, 0, 1.877, 0.899, 0.737, 0.264, 0.016)
    ring(p, iron, 0, 0, 2.433, 0.889, 0.624, 0.111)
    rodY(p, bright, 0, -0.931, 0, 0.119, 0.376)
    rodY(p, brass, 0, -1.176, 0, 0.176, 0.101)
    return {
      move(t) {
        const f = acos(cos(t)) / PI
        p.position.z = 0.418 - (d + 0.418) * smooth(clamp(f / 0.642, 0, 1))
        p.rotation.z = u * smooth(clamp((f - 0.642) / 0.358, 0, 1))
      },
      labels: [tag('锁销', p, 0, -1.24, 0, -1), tag('插管', p, 0.81, 0.1, 1.658)],
      metric: '转动锁定 ' + a + '°',
    }
  },
})
