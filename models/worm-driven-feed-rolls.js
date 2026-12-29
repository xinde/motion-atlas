import {
  PI,
  bench,
  post,
  pin,
  bore,
  pulley,
  ring,
  tag,
  model,
  range,
  pick,
  orange,
  iron,
  steel,
  dark,
  brass,
} from '../lib/solid.js'
import { screw } from '../lib/helix.js'
import { lateral } from '../lib/bevel.js'
import { gear } from '../lib/gears.js'
import { bearing } from '../lib/transmission.js'

export default model({
  refs: [195, 207],
  cat: '螺旋',
  facets: { motion: ['旋转 → 旋转'], purpose: ['进给', '减速'], scene: ['机床', '输送设备'], also: ['齿轮'] },
  title: '蜗杆双辊送料',
  type: '单轴旋转 → 双辊对转',
  desc: '一根轴带动两只蜗轮反向旋转，使两个送料辊相向的表面沿同一方向移动。',
  detail:
    '比较共用蜗杆和分段蜗杆。图 195 把两只蜗轮安排在同一段螺纹的上下两侧，图 207 把两个啮合点沿轴向分开。沿辊轴观察，注意两只轮的转向。',
  english: {
    title: 'Worm-driven feed rolls',
    summary:
      'One shaft turns two worm wheels in opposite directions. The facing surfaces of the feed rolls move the same way.',
    detail:
      'Compare a shared worm with two threaded sections. Fig. 195 places the wheels above and below one length of thread. Fig. 207 separates the contact points along the shaft. Look along the roller axes to compare the directions of rotation.',
    aliases: { 195: 'Single-worm roll feed', 207: 'Twin worm feed' },
  },
  controls: [range('蜗轮齿数', 16, 26, 2, 20, ' 齿'), pick('布置', ['单段', '双段'])],
  aliases: { 195: '单蜗杆双辊送料', 207: '双蜗杆送料' },
  presets: { 207: [20, 1] },
  build(g, [n, k]) {
    const R = 0.934,
      m = (2 * R) / n,
      r = 0.362,
      y = R + r,
      h = -3.379
    bench(g, h, 7.701, 3.894)
    const axis = lateral(g)
    pin(axis, 0, 0, -3.486, 3.486)
    for (const x of [-3.096, 3.096]) bearing(g, x, 0, h)
    const u = k ? 1.266 : 0
    const set = [1, -1].map(i => {
      const wheel = gear(g, u * i, y * i, 0, n, m, iron, {
        d: 0.326,
        width: 0.177,
        add: 0.685,
        helix: (0.325 * m) / (2 * r * R),
      })
      const worm =
        i === 1 || k
          ? screw(axis, orange, 0, 0, i * u, r - 1.173 * m, r + 0.655 * m, PI * m, k ? 1.813 : 3.718, {
              h: bore,
              phase: (i * PI) / 2,
              width: 0.229,
              top: 0.063,
            })
          : null
      post(g, u * i, y * i, h, i > 0 ? -1.497 : -0.866, 1.622)
      pulley(wheel, 0, 0, 1.042, k ? 1.788 : y - 0.012, i > 0 ? brass : steel, 0.832, 6)
      ring(wheel, dark, 0, 0, 0.444, 0.194, bore, 0.462)
      return { wheel, worm, i }
    })
    return {
      move(t) {
        for (const { i, wheel, worm } of set) {
          if (worm) worm.rotation.z = t
          wheel.rotation.z = (-i * PI) / 2 + (i > 0 || k ? PI / n : 0) - (t * i) / n
        }
      },
      labels: [tag('主动蜗杆', axis, 0, 0, -2.11, -1), tag('送料辊', set[0].wheel, 0, 0, 1.593)],
      metric: '减速比 ' + n + ' ∶ 1',
    }
  },
})
