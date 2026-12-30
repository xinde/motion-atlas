import {
  model,
  range,
  bench,
  rodY,
  paint,
  iron,
  dark,
  tan,
  deg,
  group,
  teal,
  TAU,
  brass,
  cos,
  sin,
  ball,
  bright,
  orange,
  box,
  steel,
  smooth,
  phase,
  tag,
} from '../lib/solid.js'
import { washerY, rig } from '../lib/assemblies/exhibit.js'
import { gridSurface } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 99,
  modern: true,
  cat: '螺旋',
  facets: {
    motion: ['旋转 → 旋转', '旋转 → 直线'],
    purpose: ['夹紧', '锁定与释放'],
    scene: ['手动工具'],
    also: ['摩擦'],
  },
  title: '角磨机快锁盘',
  type: '旋转 → 旋转',
  desc: '滚动斜面改变法兰间距，卸载环先消除夹紧力再松开。',
  detail:
    '环面上的滚珠沿斜坡下移，使上法兰回退，先消除轴向预紧。随后螺母与卸载环一起松转。滚道分成相同的扇区，每颗球沿各自轨迹运动。',
  english: {
    title: 'Tool-free flange nut',
    summary: 'Rolling ramps unload the flange before the fastener turns.',
    detail:
      'Balls descend separate inclined tracks, letting the pressure plate withdraw. The release ring can then turn with the nut. The track sectors illustrate the two stages.',
  },
  keywords: '斜面角 环转角',
  angle: 77,
  controls: [range('滚道坡角', 5, 14, 1, 10, '°'), range('卸载环转角', 26, 68, 1, 49, '°')],
  build(g, [ramp, sweep]) {
    bench(g, -1.966, 5.628, 4.851)
    rodY(g, paint, 0, -1.426, 0, 0.317, 1.054)
    washerY(g, iron, 0, -0.927, 0, 1.506, 0.335, 0.167)
    washerY(g, dark, 0, -0.699, 0, 2.274, 0.353, 0.264)
    const center = 0.952,
      r = 0.179,
      k = center * tan(ramp * deg)
    const base = group(g)
    washerY(base, teal, 0, -0.428, 0, 1.317, 0.368, 0.204)
    const rollers = group(g)
    for (let i = 0; i < 3; i++) {
      const a = (TAU * i) / 3
      const surface = gridSurface(base, brass, 32, 4)
      surface.reshape((v, w, h, j) => {
        const q = 1.788 * v,
          R = center + (j === 1 || j === 2 ? 0.278 : -0.278)
        return [R * cos(a + q), j === 2 || j === 3 ? -0.307 + k * q : -0.317, R * sin(a + q)]
      })
      ball(rollers, bright, center * cos(a), 0, center * sin(a), r)
    }
    const ringTop = group(g)
    rodY(ringTop, orange, 0, 0.081, 0, 1.268, 0.162)
    rodY(ringTop, dark, 0, 0.284, 0, 0.694, 0.243)
    box(ringTop, steel, 0, 0.439, 0, 0.149, 0.078, 1.044)
    return rig(
      (t, u) => {
        const loosen = smooth(phase(u, 0.649, 1)),
          v = 1.507 - sweep * deg * smooth(phase(u, 0, 0.639))
        base.rotation.y = loosen * 0.689
        rollers.rotation.y = base.rotation.y - v
        rollers.position.y = -0.288 + k * v + r / cos(ramp * deg)
        ringTop.position.y = rollers.position.y + r + 0.02
        ringTop.rotation.y = base.rotation.y + (1.507 - v) * 2
      },
      tag('滚动斜面', base, 0.586, -0.129, 0.952, -1),
      tag('卸载环', ringTop, 0.627, 0.18, 0.813),
      tag('滚珠组', rollers, 0.952, 0, 0, 1, 1)
    )
  },
})
