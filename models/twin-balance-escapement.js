import {
  PI,
  sin,
  group,
  bench,
  post,
  pin,
  bore,
  pulley,
  ring,
  box,
  tag,
  model,
  range,
  round,
  iron,
  steel,
  dark,
  brass,
  orange,
} from '../lib/solid.js'
import { gear, annulus, meshAngle } from '../lib/gears.js'

export default model({
  refs: [402],
  cat: '擒纵',
  facets: {
    motion: ['往复 → 步进', '摆动 → 旋转'],
    purpose: ['计时', '锁定与释放'],
    scene: ['钟表'],
    also: ['钟表'],
  },
  title: '双摆轮擒纵',
  type: '摆杆摇动 → 双轮反向',
  desc: '一个摆架带着内外两条齿圈，分别啮合两根摆轴上的小齿轮。两只摆轮同步反向摆动。',
  detail:
    '内啮合与外啮合的方向关系相反。虽然摆架只做短程摆动，两个小轮却能获得相反的较大摆角。本例把原图中的扇齿延伸成完整齿圈，便于观察两条传动路径。',
  english: {
    title: 'Twin balance escapement',
    summary:
      'A rocking frame carries internal and external teeth that drive two balance pinions in opposite directions.',
    detail:
      'Internal and external gear meshes produce opposite directions of rotation. A small swing of the frame gives both pinions larger, opposite swings. The model extends the original sectors into full rings to make the two drive paths visible.',
  },
  controls: [range('摆架半角', 7, 19, 1, 12, '°'), range('小轮齿数', 12, 18, 2, 14, ' 齿')],

  build(g, [a, n]) {
    const h = -2.597,
      m = 3.55 / 50,
      R = (m * n) / 2,
      D = 1.775 + R,
      X = 1.775 - R
    bench(g, h, 7.557, 4.277)
    post(g, 0, 0, h, -1.674, 1.512)
    const frame = group(g)
    gear(frame, 0, 0, -0.441, 50, m, iron)
    annulus(frame, 0, 0, 0.103, 50, m, dark)
    let pivot = group(frame)
    box(pivot, steel, 0, 1.014, 0.459, 0.226, 1.786, 0.143)
    ring(pivot, brass, 0, 0, 0.502, 0.247, bore, 0.147)
    const wheels = [0, 1].map(j => {
      const x = j ? X : -D,
        z = j ? 0.103 : -0.441
      post(g, x, 0, h, j ? 1.649 : -1.284, j ? 1.931 : 1.478)
      if (j) pin(g, x, 0, -0.188, 1.521, 0.096, 0)
      const p = gear(g, x, 0, z, n, m, orange, { window: 0, d: 0.316 })
      pulley(p, 0, 0, 1.043 - z, 0.929, j ? iron : brass, 0.166, 5)
      return p
    })
    return {
      move(t) {
        const v = (sin(t) * a * PI) / 180
        frame.rotation.z = v
        wheels[0].rotation.z = meshAngle(v, 50, n, PI)
        wheels[1].rotation.z = PI / n + (v * 50) / n
      },
      labels: [tag('左摆轮', wheels[0], 0, 0, 1.773, -1), tag('右摆轮', wheels[1], 0, 0, 1.17)],
      metric: '摆轮半角 ' + round((a * 50) / n, 1) + '°',
    }
  },
})
