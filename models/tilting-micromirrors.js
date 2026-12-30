import {
  model,
  range,
  bench,
  box,
  teal,
  group,
  brass,
  rodY,
  iron,
  disc,
  bright,
  orange,
  deg,
  cos,
  PI,
  sin,
  tag,
} from '../lib/solid.js'
import { copper, rig } from '../lib/assemblies/exhibit.js'
import { ray, cyan, laser } from '../lib/assemblies/optics.js'

export default model({
  refs: [],
  project: 34,
  modern: true,
  cat: '光学',
  facets: {
    motion: ['摆动 → 摆动', '状态变化 → 位移'],
    purpose: ['通光调节', '切换与联锁'],
    scene: ['微机电', '摄影与影像'],
    also: ['弹性结构', '电子器件'],
  },
  title: '微反射镜阵列',
  type: '摆动 → 摆动',
  desc: '扭梁上的小镜片在两个限位面间翻转，切换反射方向。',
  detail:
    '扭梁两端固定在基板支座上，微镜按不同相位在两个倾角间切换。中间镜片的反射光方向随镜面法线改变，拖动点亮占比可比较两种状态的持续时间。',
  english: {
    title: 'Tilting micromirrors',
    summary: 'Hinged micromirrors direct reflected light into alternating paths.',
    detail:
      'The supports hold each torsion beam at its ends. The highlighted mirror steers a ray as its normal tilts. Duty fraction changes the time spent in each state.',
  },
  keywords: '倾角 占空比',
  angle: 101,
  controls: [range('镜片摆角', 6, 18, 1, 13, '°'), range('点亮占比', 0.2, 0.8, 0.05, 0.55)],
  build(g, [tilt, duty]) {
    bench(g, -0.51, 6.243, 4.764)
    box(g, teal, 0, -0.369, 0, 5.764, 0.281, 4.091)
    const mirrors = []
    for (let k = -1; k <= 1; k++)
      for (let i = -2; i <= 2; i++) {
        const seat = group(g, 1.059 * i, 0.051, k * 1.28)
        for (const s of [-1, 1]) box(seat, brass, 0, -0.139, s * 0.565, 0.18, 0.281, 0.129)
        rodY(seat, iron, 0, -0.197, 0, 0.31, 0.151)
        const mirror = group(seat)
        disc(mirror, copper, 0, 0, 0, 0.042, 0.972)
        box(mirror, k || i ? bright : orange, 0, 0.069, 0, 0.963, 0.056, 0.944, 0.021)
        mirrors.push([mirror, k * 1.54 + i * 0.877])
      }
    const input = ray(g, cyan, 0.022),
      reflected = ray(g, laser, 0.021)
    return rig(
      t => {
        for (const [o, p] of mirrors) o.rotation.z = tilt * deg * Math.tanh(14 * (cos(t + p) - cos(duty * PI)))
        const a = mirrors[7][0].rotation.z
        const hit = [0, 0.051 + 0.097 / cos(a), 0]
        input.join([0, 2.332, 0], hit)
        reflected.join(hit, [-2.233 * sin(2 * a), hit[1] + 2.233 * cos(2 * a), 0])
      },
      tag('扭转微镜', mirrors[7][0], 0.17, 0.084, 0),
      tag('扭梁', mirrors[1][0], 0, 0, 0.469, -1)
    )
  },
})
