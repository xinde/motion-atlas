import {
  PI,
  TAU,
  deg,
  xy,
  round,
  model,
  pick,
  group,
  bench,
  post,
  place,
  face,
  arm,
  pin,
  box,
  tag,
  orange,
  iron,
  steel,
  bright,
  dark,
  paint,
} from '../lib/solid.js'
import { ratchet } from '../lib/ratchet.js'
import { toothCount, steps, driver, lift, ratchetStep } from '../lib/assemblies/pawl-drives.js'

export default model({
  refs: [75, 225, 235, 232, 277],
  cat: '棘轮',
  facets: {
    motion: ['往复 → 步进', '摆动 → 旋转'],
    purpose: ['进给', '单向传动'],
    scene: ['机床', '自动化'],
    also: ['间歇'],
  },
  title: '摇臂棘轮进给',
  type: '往复摆动 → 间歇转动',
  desc: '棘爪随摇臂前进时推着棘轮走，返程时沿齿背抬起，越过齿尖。',
  detail:
    '把单程齿数调成 1，拖动相位，观察爪尖先抵住陡面、再沿缓坡滑过。图 75 用往复杆推动摇臂，图 225 直接摆动手柄，图 235 靠弹簧保持接触。图 277 在此只保留通用的弹簧拨爪分度运动。这里用径向导向的棘爪展示接触过程。',
  english: {
    title: 'Rocking ratchet feed',
    summary:
      'The rocking arm drives the ratchet through a pawl. On return the pawl rides up the tooth backs and over the tips.',
    detail:
      'Set the advance to 1 tooth and scrub the phase. The tip bears on the steep face, then climbs the gentle slope. Fig. 75 uses a reciprocating rod, Fig. 225 a hand lever and Fig. 235 a spring to maintain contact. Fig. 277 shows only the general spring-pawl indexing action. A radial guide makes the contact easy to follow.',
    aliases: {
      75: 'Pushrod ratchet feed',
      225: 'Rocking arm ratchet',
      232: 'Lifting pawl feed',
      235: 'Spring pawl feed',
      277: 'Spring pawl indexer',
    },
  },
  controls: [toothCount, steps, pick('驱动件', ['推杆', '摇臂', '带簧摇臂'])],
  presets: { 225: [14, 1, 1], 235: [18, 1, 2], 232: [12, 2, 1], 277: [10, 1, 2] },
  aliases: {
    75: '推杆棘轮进给',
    225: '摇臂棘轮',
    235: '弹簧棘爪进给',
    232: '提爪棘轮进给',
    277: '弹簧拨爪分度',
  },
  build(g, [n, k, mode]) {
    const R = 1.563,
      h = -2.284,
      s = (k * TAU) / n,
      x = mode ? 0 : -0.82
    bench(g, h, 6.697, 3.23)
    post(g, x, 0, h, -0.786, 0.983)
    const w = ratchet(g, x, 0, 0, R, n, iron)
    const shift = (Math.round(((PI - s / 2) * n) / TAU) * TAU) / n
    const pawn = driver(g, w, shift, 0.436, orange, mode === 2)
    const lever = arm(g, steel, 1.586, 0.634, 0.176, 0.141, { bush: false })
    lever.position.x = x
    pin(lever, 1.586, 0, -0.09, 0.383)
    const rod = mode ? null : arm(g, bright, 2.45, 0.865, 0.156, 0.12, { bush: false })
    const slide = group(g),
      Y = -0.327,
      L = 2.45
    if (!mode) {
      pin(slide, 0, 0, 0.725, 1.114)
      box(slide, dark, 0, 0, 0.502, 0.48, 0.491, 0.446)
      box(slide, orange, 0.536, 0, 0.456, 0.988, 0.201, 0.232)
      box(g, paint, 2.471, (Y + h) / 2 - 0.278, 0.449, 0.343, Y - h - 0.556, 0.591)
      box(g, iron, 2.471, Y - 0.329, 0.463, 2.889, 0.139, 0.548)
    }
    return {
      move(t) {
        const a = s * lift(t),
          u = ratchetStep(t, s),
          v = a - s / 2 - 0.783
        pawn.set(a, u)
        w.rotation.z = u
        lever.rotation.z = v
        if (rod) {
          const P = xy(x, 0, 1.586, v),
            Q = [P[0] + Math.sqrt(L ** 2 - (Y - P[1]) ** 2), Y]
          face(rod, P, Q)
          place(slide, Q)
        }
      },
      labels: [tag('棘爪', pawn.p, R + 0.123, 0, 0.246, -1), tag('棘轮', w, 0.793, 0, 0.163)],
      metric: '每周期转过 ' + round(s / deg) + '°',
    }
  },
})
