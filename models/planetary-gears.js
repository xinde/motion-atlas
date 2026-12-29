import {
  PI,
  TAU,
  cos,
  sin,
  model,
  pick,
  range,
  round,
  bench,
  post,
  arm,
  group,
  pin,
  pulley,
  ring,
  disc,
  tag,
  steel,
  orange,
  brass,
  iron,
  dark,
  bore,
} from '../lib/solid.js'
import { gear, annulus, meshAngle } from '../lib/gears.js'

export default model({
  refs: [505, 412],
  cat: '齿轮',
  facets: {
    motion: ['旋转 → 旋转'],
    purpose: ['减速', '变速', '运动合成', '动力传递', '增速'],
    scene: ['汽车', '工业传动', '起重搬运'],
    also: ['轮系'],
  },
  title: '行星齿轮机构',
  type: '旋转运动 → 公转与自转',
  desc: '中心的太阳轮、外围的内齿圈和带着行星轮的转臂，三者中固定一个就能确定速比。',
  detail:
    '从背面看行星架的角速度。内齿圈固定时，行星架转得比太阳轮慢。固定太阳轮改由齿圈输入时，行星架和齿圈同向。图 412 在此基础上演示绞盘直连和反向减速，18 齿太阳轮配 54 齿内圈时得到 3∶1。装一颗行星轮最接近原图，装三颗时齿相必须同时满足两处啮合。',
  english: {
    title: 'Planetary gears',
    summary:
      'Fix the sun, ring or carrier to set the speed ratio between the other two members of the gear train.',
    detail:
      'Watch the carrier from behind. With the ring fixed, the carrier turns more slowly than the sun. Fix the sun instead and the carrier follows the driving ring. Fig. 412 adds direct and reverse capstan drives. An 18-tooth sun and 54-tooth ring give a 3 to 1 reduction in reverse. One planet matches the drawing. With three, each must mesh with both gears at once.',
    aliases: { 412: 'Capstan gear train', 505: 'Planetary gears' },
    keywords: 'sun gear|ring gear|epicyclic gear train',
  },
  controls: [
    range('太阳轮齿数', 12, 30, 3, 18, ' 齿'),
    range('行星轮数', 1, 3, 1, 3, ' 个'),
    pick('固定件', ['内齿圈', '太阳轮', '行星架', '绞盘直连', '绞盘减速']),
  ],
  legacy: 7,
  angle: 33,
  aliases: { 505: '行星齿轮机构', 412: '绞盘底座轮系' },
  presets: { 412: [18, 3, 4] },
  keywords: '太阳轮 内齿圈 周转轮系',
  build(g, [n, k, lock]) {
    const p = 18,
      N = n + 2 * p,
      m = 4.27 / N,
      d = (n + p) * m * 0.5,
      h = -2.532
    bench(g, h, 5.182, 3.517)
    post(g, 0, 0, h, -1.229, 0.288)
    const outer = annulus(g, 0, 0, 0, N, m)
    const sun = gear(g, 0, 0, 0, n, m, lock === 1 ? iron : orange)
    const holder = group(g, 0, 0, -0.558)
    for (let i = 0; i < k; i++) {
      const u = (i * TAU) / k
      const bar = arm(holder, lock === 1 ? iron : brass, d, 0, 0.182, 0.146, { bush: false, flat: true })
      bar.rotation.z = u
      pin(holder, d * cos(u), d * sin(u), -0.084, 0.839)
    }
    // The journal is coaxial with the sun. Rear spokes and ring lie behind
    // the carrier, with a radial skirt outside its sweep.
    ring(outer, dark, 0, 0, -0.578, 2.379, 2.296, 0.779, 0.009)
    pulley(outer, 0, 0, -0.944, 2.337, iron, 0.107, 6, bore, false)
    if (lock >= 3) {
      ring(outer, iron, 0, 0, 0.293, 2.358, 2.141, 0.152, 0.009)
      for (let i = 0; i < 6; i++)
        disc(outer, brass, 2.236 * cos((i * PI) / 3), 2.236 * sin((i * PI) / 3), 0.433, 0.062, 0.181)
    }
    const wheels = Array.from({ length: k }, (_, i) =>
      gear(holder, d * cos((i * TAU) / k), d * sin((i * TAU) / k), 0.558, p, m, steel)
    )
    return {
      move(t) {
        const s = lock === 1 ? 0 : t,
          b = lock === 1 ? t : lock === 3 ? t : lock >= 2 ? (-t * n) / N : 0,
          c = (n * s + N * b) / (N + n)
        sun.rotation.z = s
        outer.rotation.z = b
        holder.rotation.z = c
        wheels.forEach((w, i) => (w.rotation.z = meshAngle(s - c, n, p, (i * TAU) / k)))
      },
      labels: [tag('太阳轮', sun, 0, 0, 0.37, -1), tag('行星轮', wheels[0], 0, 0, 0.38, 1, 1)],
      metric:
        '齿圈 ' +
        N +
        ' 齿 · ' +
        (lock === 3
          ? '同步直连'
          : lock >= 2
            ? '反转比 ' + round(n / N, 3)
            : '行星架转速比 ' + round((lock === 1 ? N : n) / (n + N), 3)),
    }
  },
})
