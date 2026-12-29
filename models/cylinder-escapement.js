import {
  PI,
  TAU,
  deg,
  cos,
  sin,
  abs,
  smooth,
  clamp,
  mod,
  xy,
  bench,
  post,
  box,
  bore,
  ring,
  disc,
  pulley,
  sector,
  tag,
  range,
  model,
  steel,
  brass,
  iron,
  orange,
  bright,
} from '../lib/solid.js'
import { beats } from '../lib/clockwork.js'
import { balance } from '../lib/assemblies/watch-balance.js'

export default model({
  refs: [294, 295],
  cat: '擒纵',
  facets: {
    motion: ['往复 → 步进', '摆动 → 旋转'],
    purpose: ['计时', '锁定与释放'],
    scene: ['钟表'],
    also: ['钟表'],
  },
  title: '圆筒擒纵机构',
  type: '开口圆筒 → 交替放行',
  desc: '摆轴中段削出半圈开口。轮齿依次经过开口边缘，在圆筒的内外两侧交替停住。',
  detail:
    '图 294 是摆轴，295 是接触过程的放大图。切换俯视可以观察圆筒缺口和销齿之间的相位。模型以交替抽出的销齿显示放行动作，省略斜面补能过程。',
  english: {
    title: 'Cylinder escapement',
    summary:
      'A half-cylinder cutout lets the wheel teeth rest alternately against the inside and outside of the cylinder.',
    detail:
      'Figure 294 shows the balance staff. Figure 295 enlarges the tooth contact. Look down from above to compare the opening and the pin teeth. The model retracts pins in turn to show release and omits the impulse from the sloping faces.',
    aliases: { 294: 'Cylinder spindle', 295: 'Cylinder and teeth' },
  },
  controls: [range('销齿数', 8, 14, 2, 10, ' 个'), range('圆筒摆角', 55, 88, 1, 72)],
  views: { 295: '俯视' },
  angles: { 295: 138 },
  aliases: { 294: '圆筒擒纵轴', 295: '圆筒与轮齿' },
  angle: 63,
  build(g, [n, a]) {
    const y = -0.712,
      h = -2.525,
      R = 1.54,
      r = R * sin(PI / (2 * n)) + 0.091
    bench(g, h, 5.426, 3.826)
    post(g, 0, y, h, -1.316, -0.233)
    const w = pulley(g, 0, y, -0.569, R + 0.164, iron, 0.279, 6)
    const pins = []
    for (let i = 0; i < n; i++) pins.push(disc(w, brass, ...xy(0, 0, R, (TAU * i) / n), 0.494, 0.054, 0.653))
    const H = y + R
    post(g, 0, H, h, 1.565, 1.841)
    const b = balance(g, 0, H, 0.911, 0.948)
    ring(b, bright, 0, 0, 0.287, 0.163, bore, 0.308, 0.009)
    disc(b, steel, 0, 0, -0.467, 0.124, 0.789)
    sector(b, orange, 0, 0, -0.727, r + 0.034, r - 0.026, -PI / 2, PI / 2, 0.319, 0.006)
    box(b, orange, r * 0.5, 0, -0.537, r + 0.021, 0.094, 0.075, 0.009)
    return {
      move(t) {
        w.rotation.z = PI / 2 - PI / (2 * n) + beats(t, n)
        b.rotation.z = PI * 0.5 + a * deg * cos(t)
        pins.forEach((p, j) => {
          const u = mod((TAU * j) / n + w.rotation.z - PI / 2 + PI) - PI
          const extension = smooth(clamp((abs(2 * R * sin(u / 2) - 0) - r - 0.101) / 0.063, 0, 1))
          const top = 0.487 + 0.302 * extension
          p.position.z = (top + 0.19) / 2
          p.scale.z = (top - 0.19) / 0.653
        })
      },
      labels: [tag('开口圆筒', b, 0, -r, -0.667), tag('销齿轮', w, -1.113, 0, 0.154, -1)],
    }
  },
})
