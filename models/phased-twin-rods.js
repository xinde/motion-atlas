import { PI, xy, place, group, pin, bench, post, tag, model, range, steel, orange, iron } from '../lib/solid.js'
import { connecting } from '../lib/linkage.js'

export default model({
  refs: [230],
  cat: '连杆',
  facets: { motion: ['旋转 → 旋转'], purpose: ['动力传递'], scene: ['发动机', '工业传动'] },
  title: '错相双连杆',
  type: '平行轴 → 同速转动',
  desc: '前后两组曲柄错开安装。一组通过死点的时候，另一组仍有足够的力臂。',
  detail: '从侧面看两套曲柄共用同一对轴。把相差角调到 90°，一组连杆与曲柄共线时，另一组的曲柄恰好与连杆垂直。',
  english: {
    title: 'Phased twin rods',
    summary:
      'Two crank sets are mounted out of phase. When one reaches dead center, the other still has leverage.',
    detail:
      'The side view shows both sets on the same pair of shafts. Set the phase difference to 90°. When one crank lines up with its rod, the other crank stands at right angles to its rod.',
  },
  controls: [range('相位差', 32, 148, 1, 90, '°'), range('曲柄半径', 0.462, 1.134, 0.004, 0.81)],

  build(g, [delta, r]) {
    const h = -2.147,
      D = 3.851
    bench(g, h, 7.157, 4.232)
    const ends = [-1, 1].map(i => {
      const x = (i * D) / 2
      post(g, x, 0, h, -0.096, 0.847)
      pin(g, x, 0, -0.856, -0.236, 0.095, -1)
      const p = group(g, x)
      for (const s of [-1, 1]) {
        const q = connecting(p, s < 0 ? iron : orange, r, s * 0.684)
        q.rotation.z = s < 0 ? (delta * PI) / 180 : 0
        pin(q, r, 0, s === 1 ? -0.085 : -0.546, s === 1 ? 0.546 : 0.085, 0.104, s)
      }
      return p
    })
    const links = [-1, 1].map(i => connecting(g, steel, D, 1.051 * i))
    return {
      move(t) {
        ends.forEach(p => (p.rotation.z = t))
        links.forEach((p, i) => place(p, xy(-D / 2, 0, r, t + (i ? 0 : (delta * PI) / 180))))
      },
      labels: [tag('前连杆', links[1], D * 0.68, 0, 0.088), tag('后连杆', links[0], D * 0.26, 0, 0.088, -1)],
    }
  },
})
