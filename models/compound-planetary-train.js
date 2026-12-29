import {
  PI,
  round,
  model,
  range,
  pick,
  group,
  arm,
  post,
  bench,
  ring,
  pin,
  bore,
  tag,
  brass,
  orange,
  dark,
  steel,
  iron,
} from '../lib/solid.js'
import { gear, meshAngle } from '../lib/gears.js'

export default model({
  refs: [502],
  cat: '轮系',
  facets: {
    motion: ['旋转 → 旋转'],
    purpose: ['运动合成', '减速', '变速'],
    scene: ['工业传动', '机床'],
    also: ['齿轮'],
  },
  title: '复合行星轮系',
  type: '公转与自转 → 合成输出',
  desc: '行星架上装了两只同轴固连的齿轮。后轮跟中心轮啮合，前轮驱动末轮。末轮既能随架绕行，也能移回主轴。',
  detail:
    '先把后侧中心轮固定，再调它的速度。两级外啮合使末轮相对行星架的转向与首轮相同。更换第二级齿数时，两轮齿数之和保持不变，以维持相同中心距。',
  english: {
    title: 'Compound planetary train',
    summary:
      'Two gears share a planet shaft. The rear gear meshes with the sun and the front one drives the output wheel.',
    detail:
      'Choose an output wheel that orbits with the carrier or sits on the main axis. Hold the rear sun gear still, then vary its speed. Two external meshes make the first and last gears turn the same way relative to the carrier. The second pair keeps a constant tooth sum to preserve center distance.',
    keywords: 'epicyclic gear train|compound gear train',
  },
  controls: [
    pick('输出位置', ['随架公转', '主轴同心']),
    range('中心轮相对转速', -0.5, 1.5, 0.05, 0, '×'),
    range('前侧行星轮', 16, 26, 1, 24, ' 齿'),
  ],
  keywords: '周转轮系 复合轮系',
  angle: 18,
  build(g, [same, k, e]) {
    const a = 26,
      f = 16,
      n = a + f - e,
      M = 0.078,
      D = (M * (a + f)) / 2,
      x = same ? 0 : 2 * D,
      h = same ? -3.201 : -4.753
    bench(g, h, same ? 5.958 : 8.144, 3.826)
    post(g, 0, 0, h, -1.44, 0.911)
    const A = gear(g, 0, 0, -0.261, a, M, iron, { d: 0.312 })
    const frame = group(g)
    arm(frame, dark, same ? D : x, -0.831, 0.213, 0.183, {
      holes: (same ? [0, D] : [0, D, x]).map(v => [v, 0, bore]),
      flat: true,
    })
    pin(frame, D, 0, -1.029, 0.88)
    if (!same) pin(frame, x, 0, -1.024, 0.922)
    const F = gear(frame, D, 0, -0.261, f, M, orange, { d: 0.312 })
    const E = gear(frame, D, 0, 0.436, e, M, brass, { d: 0.321 })
    ring(F, dark, 0, 0, 0.371, 0.207, bore, 0.322)
    const out = gear(frame, x, 0, 0.436, n, M, steel, { d: 0.321 })
    const ratio = (a * e) / (f * n)
    return {
      move(t) {
        frame.rotation.z = t
        A.rotation.z = k * t
        F.rotation.z = E.rotation.z = meshAngle((k - 1) * t, a, f, 0)
        out.rotation.z = meshAngle(E.rotation.z, e, n, same ? PI : 0)
      },
      labels: [tag('双联行星轮', E, 0.259, 0, 0.184), tag('末轮', out, 0, 0, 0.52, -1)],
      metric: '末轮绝对转速 ' + round(1 + (k - 1) * ratio, 3) + '×',
    }
  },
})
