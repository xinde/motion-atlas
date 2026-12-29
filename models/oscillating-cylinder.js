import {
  PI,
  hypot,
  asin,
  xy,
  angle,
  group,
  bench,
  post,
  bore,
  ring,
  disc,
  box,
  tag,
  iron,
  dark,
  steel,
  model,
  range,
  pick,
  round,
} from '../lib/solid.js'
import { cylinder, piston } from '../lib/cylinder.js'
import { crankDisk } from '../lib/linkage.js'

export default model({
  refs: [344, 345],
  cat: '活塞',
  facets: {
    motion: ['旋转 → 直线', '旋转 → 摆动', '直线 → 旋转'],
    purpose: ['动力转换', '往复驱动'],
    scene: ['发动机', '船舶'],
    also: ['连杆'],
  },
  title: '摆动气缸机构',
  type: '曲柄回转 → 缸体摆动',
  desc: '连杆直接连在活塞上，气缸自己绕耳轴摆动，对准曲柄销的方向。',
  detail:
    '在气缸中部设置支点，或把它移到一端并将整个布置倒置，可以省去直线滑架。切换侧面观察固定耳轴与往复活塞杆的相对位置。',
  english: {
    title: 'Oscillating cylinder',
    summary:
      'The piston connects directly to the crankpin. The cylinder swings on trunnions to stay aligned with the rod.',
    detail:
      'The pivot can lie near the middle of the cylinder or at one end in an inverted layout. Either arrangement dispenses with a separate linear slide. From the side, compare the fixed trunnion axis with the path of the piston rod.',
    aliases: { 344: 'Trunnion cylinder', 345: 'Inverted cylinder' },
  },
  controls: [
    range('曲柄半径', 0.364, 0.749, 0.005, 0.604),
    pick('耳轴位置', ['缸体中部', '顶部倒置']),
    range('轴间距', 3.424, 3.924, 0.005, 3.719),
  ],
  aliases: { 344: '中置耳轴摆缸', 345: '倒置摆缸' },
  presets: { 345: [0.544, 1, 3.624] },
  build(g, [r, k, d]) {
    const sign = k ? -1 : 1,
      A = [0, d * 0.5 * sign],
      B = [0, -d * 0.5 * sign],
      h = -3.579,
      z = 0.629
    bench(g, h, 4.398, 3.944)
    const crank = crankDisk(g, A, r, h, -0.431, 1.381, r + 0.327)
    post(g, ...B, h, k ? -1.476 : -0.861, -0.337, 0.104, 0.311, 0.349, 0)
    const frame = group(g, ...B, z),
      u = k ? 0.817 : 0
    cylinder(frame, 0, u, 0, 0.573, 2 * r)
    disc(frame, iron, 0, 0, -0.783, 0.173, 0.342)
    if (k) box(frame, dark, 0, 0.357, -0.791, 0.269, 1.08, 0.224)
    const head = piston(frame, 0, u, 0, 0.573, d - u - 0.152)
    ring(head, steel, 0, d - u, 0, 0.196, bore, 0.466)
    return {
      move(t) {
        const p = xy(...A, r, t)
        crank.rotation.z = t
        frame.rotation.z = angle(B, p) - PI / 2
        head.position.y = u + hypot(p[0], p[1] - B[1]) - d
      },
      labels: [tag('摆动缸', frame, -0.644, u, 0, -1), tag('曲柄销', crank, r, 0, 1.432)],
      metric: '最大摆角 ' + round((asin(r / d) * 180) / PI, 1) + '°',
    }
  },
})
