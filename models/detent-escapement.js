import {
  PI,
  TAU,
  cos,
  sin,
  abs,
  smooth,
  max,
  mod,
  group,
  bench,
  post,
  box,
  disc,
  tag,
  range,
  pick,
  model,
  round,
  steel,
  dark,
  brass,
  orange,
  paint,
} from '../lib/solid.js'
import { escapeWheel, suspension } from '../lib/clockwork.js'
import { cord } from '../lib/bands.js'
import { balance, impulse } from '../lib/assemblies/watch-balance.js'

export default model({
  refs: [291, 313, 308],
  cat: '擒纵',
  facets: {
    motion: ['往复 → 步进', '摆动 → 旋转'],
    purpose: ['计时', '锁定与释放'],
    scene: ['钟表', '船舶'],
    also: ['钟表'],
  },
  title: '单向脱离式擒纵',
  type: '摆动一周 → 释放一齿',
  desc: '摆轮上的拨钉从一侧经过时抬起止动件，从另一侧返回时让簧片弯过。只有一个方向放行。',
  detail:
    '拨动相位，比较摆轮两次经过中位时的不同作用。图 291 和 313 采用长短不同的弹性止动杆，图 308 用摆杆和活动卡爪，只有释放瞬间与擒纵轮发生作用。这里用规定的弹性位移表示解锁。',
  english: {
    title: 'Detent escapement',
    summary:
      'A pin on the balance lifts the detent in one direction. On the return it flexes a spring and passes freely.',
    detail:
      'Scrub through the two center crossings to see why only one releases a tooth. Figures 291 and 313 use spring detents of different lengths. Figure 308 uses a pivoted lever and movable catch that act on the wheel only at release. The model prescribes the spring deflection.',
    aliases: { 291: 'Arnold’s detent', 308: 'Detached pendulum', 313: 'Chronometer escapement' },
    keywords: 'marine chronometer|precision timekeeping',
  },
  controls: [pick('解锁件', ['长簧片', '短簧片', '钟摆']), range('轮齿数', 12, 24, 2, 18, ' 齿')],
  presets: { 313: [1, 20], 308: [2, 16] },
  aliases: { 291: '阿诺德自由擒纵', 313: '天文台表擒纵', 308: '脱离式钟摆擒纵' },
  keywords: '航海钟 精密钟表',
  build(g, [k, n]) {
    const h = -2.698,
      x = -0.906,
      y = -0.476,
      R = 1.651,
      P = [0.636, 2.35]
    bench(g, h, 6.347, 3.412)
    post(g, x, y, h, -0.859, 0.315)
    post(g, ...P, h, -1.207, 1.104)
    const w = escapeWheel(g, x, y, 0, n, R)
    const b = k === 2 ? suspension(g, ...P, 0.797, 3.481) : balance(g, ...P, 0.811, 1.033)
    disc(b, steel, -0.702, -0.561, -0.147, 0.087, 0.297)
    if (k === 2) box(b, brass, -0.376, -0.561, 0, 0.753, 0.138, 0.16)
    const lock = group(g, x, 0, 0)
    const d = k === 1 ? 2.207 : 3.091
    const strip = cord(g, orange, 0.071, 52)
    const spring = cord(g, brass, 0.029, 42)
    box(g, paint, d + x + 0.186, h / 2 + 0.766, 0.226, 0.312, -h + 1.529, 0.327)
    disc(g, dark, d + x + 0.123, 1.405, 0.546, 0.139, 0.318)
    box(lock, brass, 0, 0.161, 0.089, 0.079, 0.324, 0.462)
    return {
      move(t) {
        const u = mod(t),
          f = max(0, 1 - abs(u - PI / 2) / 0.739),
          s = smooth(f)
        b.rotation.z = (k === 2 ? 0.318 : 0.912) * cos(t)
        w.rotation.z = PI / 2 - PI / n + (TAU / n) * impulse(t, 0.048)
        const H = y + R - 0.158 + 0.621 * s
        lock.position.y = H
        strip.setPath(v => [x + v * (d - 0.058), H + 0.349 + (1.062 - H) * smooth(v), 0.41])
        spring.setPath(v => [
          x + 0.391 + v * (d - 0.43),
          H + 0.168 + (1.237 - H) * smooth(v) - 0.139 * max(0, -sin(t)) * sin(PI * v),
          0.258,
        ])
      },
      labels: [tag('止动件', lock, 0, 0.21, 0.199, -1), tag(k === 2 ? '摆锤' : '摆轮', b, 0, 0, 0.189)],
      metric: '每周期释放 ' + round(360 / n, 1) + '°',
    }
  },
})
