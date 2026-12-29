import {
  PI,
  TAU,
  mod,
  cos,
  xy,
  face,
  bench,
  post,
  pin,
  slotted,
  ring,
  tag,
  range,
  model,
  steel,
  iron,
  orange,
  bright,
} from '../lib/solid.js'
import { crankDisk } from '../lib/linkage.js'
import { ratchet, ratchetPawl } from '../lib/ratchet.js'

export default model({
  refs: [370],
  cat: '连杆',
  facets: {
    motion: ['曲线轨迹', '旋转 → 摆动'],
    purpose: ['研磨与抛光', '运动合成'],
    scene: ['机床', '仪器仪表'],
    also: ['加工'],
  },
  title: '镜面复合抛光机构',
  type: '偏心摆动 → 复合研磨',
  desc: '长杆一端由曲柄带动，另一端在导销附近一边滑动一边摆动。装在长杆上的镜盘还会逐齿转动。',
  detail:
    '在曲柄绕过同一位置时，检查镜盘上的橙色点。由于棘轮在每个周期还要前进一步，下一次接触位置发生改变。省略抛光介质和机盖。',
  english: {
    title: 'Mirror polishing machine',
    summary:
      'A crank rocks a long arm that slides past a guide pin. The mirror plate on the arm also turns one tooth at a time.',
    detail:
      'Follow the orange dot each time the crank returns to the same angle. The ratchet advances one step per cycle, moving the next point of contact around the plate. The polishing medium and housing are omitted.',
  },
  controls: [range('偏心半径', 0.319, 0.718, 0.003, 0.568), range('每圈拨齿', 1, 4, 1, 2, ' 齿')],

  build(g, [r, k]) {
    const H = 1.624,
      h = -3.694
    bench(g, h, 5.54, 4.406)
    const crank = crankDisk(g, [0, H], r, h, -0.448, 1.072)
    const lever = slotted(g, steel, 4.231, 0.327, 0.261, 0.173, 2.754, 4.224, 0.123)
    const mirror = ratchet(lever, 1.843, 0, 0.63, 1.014, 20, orange, 0.197)
    ring(mirror, bright, 0, 0, 0.156, 0.731, 0.116, 0.109)
    const pawl = ratchetPawl(lever, mirror, PI, iron, 0.031)
    post(g, 0, -1.889, h, -1.417, 0.544)
    pin(lever, 1.843, 0, -0.123, 0.89)
    return {
      move(t) {
        crank.rotation.z = t
        face(lever, xy(0, H, r, t), [0, -1.889])
        const u = mod(t),
          f = 0.5 - 0.5 * cos(t)
        const q = ((k * PI) / 10) * (Math.floor(t / TAU) + (u < PI ? f : 1))
        mirror.rotation.z = q
        pawl.set(((k * PI) / 10) * f, q)
      },
      labels: [tag('镜盘', mirror, 0.362, 0.438, 0.234), tag('导销', g, 0, -1.889, 0.634, -1)],
    }
  },
})
