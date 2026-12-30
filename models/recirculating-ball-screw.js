import {
  model,
  range,
  bench,
  group,
  PI,
  steel,
  disc,
  brass,
  hypot,
  TAU,
  sector,
  teal,
  sin,
  cos,
  box,
  glass,
  floor,
  ball,
  bright,
  orange,
  mod,
  tag,
} from '../lib/solid.js'
import { screw } from '../lib/helix.js'
import { pillar, rig } from '../lib/assemblies/exhibit.js'
import { gridSurface } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 101,
  modern: true,
  cat: '螺旋',
  facets: {
    motion: ['旋转 → 直线', '曲线轨迹'],
    purpose: ['进给', '导向与支承'],
    scene: ['机床', '机器人'],
    also: ['滚动导向'],
  },
  title: '循环滚珠丝杠',
  type: '旋转 → 直线',
  desc: '滚珠沿螺旋承载道前进，通过回流器绕回起点。',
  detail:
    '丝杠转动时，螺母按导程平移。滚珠沿负载螺旋线推进，在末端绕入外置回流器，再回到起点。标色滚珠可跟踪整个闭合循环，局部剖开螺母以观察滚道。',
  english: {
    title: 'Recirculating ball screw',
    summary: 'A translating nut returns balls through an external crossover.',
    detail:
      'Screw angle sets nut travel through the lead. Follow the orange ball along the working helix and back through the return path. Part of the nut is open to expose the circuit.',
  },
  keywords: '导程 回流圈数',
  angle: 77,
  controls: [range('导程', 0.56, 0.84, 0.02, 0.7), range('回流圈数', 2, 4, 1, 3)],
  build(g, [lead, turns]) {
    bench(g, -1.694, 9.086, 4.293)
    const housing = group(g)
    housing.rotation.y = PI / 2
    const shaft = screw(housing, steel, 0, 0, 0, 0.537, 0.716, lead, 7.075, {
      phase: PI * turns,
      width: 0.135,
      top: 0.068,
    })
    for (const s of [-1, 1]) {
      pillar(g, s * 3.819, -1.694, 0.629, 0, 0.517, 1.187)
      disc(housing, brass, 0, 0, s * 3.582, 0.444, 0.044)
    }
    const nut = group(housing)
    const r = 0.688,
      D = turns * lead,
      h = D / 2,
      H = 1.413,
      arc = turns * hypot(TAU * r, lead)
    // The return guide has radiused bends. Ball centers and the bore use the
    // same arclength parameter, including the two quarter circles.
    const elbow = 0.271,
      straight = H - r - elbow,
      bend = (elbow * PI) / 2,
      run = D - 2 * elbow
    const back = 2 * (straight + bend) + run,
      total = arc + back
    sector(nut, teal, 0, 0, 0, 1.245, 0.836, -PI / 2, PI - 0.315, D + 0.68)
    function path(d) {
      if (d <= straight) return [-r - d, h, -1, 0]
      d -= straight
      if (d <= bend) {
        const a = d / elbow
        return [-H + elbow - elbow * sin(a), h - elbow + elbow * cos(a), -cos(a), -sin(a)]
      }
      d -= bend
      if (d <= run) return [-H, h - elbow - d, 0, -1]
      d -= run
      if (d <= bend) {
        const a = d / elbow
        return [-H + elbow - elbow * cos(a), -h + elbow - elbow * sin(a), sin(a), -cos(a)]
      }
      return [-r - straight + d - bend, -h, 1, 0]
    }
    const orbit = d => {
      if (d <= arc) {
        const a = (d / arc) * turns * TAU + PI
        return [r * cos(a), r * sin(a), (D * d) / arc - h]
      }
      const [x, z] = path(d - arc)
      return [x, 0, z]
    }
    for (const z of [-h, h]) box(nut, teal, -1.068, 0.287, z, 0.205, 0.233, 0.237)
    const guide = gridSurface(nut, glass, 108, 24)
    guide.reshape((u, v) => {
      const [x, z, dx, dz] = path(0.119 + (back - 0.238) * u)
      const y = 0.144 * cos(TAU * v),
        offset = 0.144 * sin(TAU * v)
      return [x - dz * offset, y, z + dx * offset]
    })
    const count = floor(total / 0.375)
    const balls = Array.from({ length: count }, (_, i) => ball(nut, i ? bright : orange, 0, 0, 0, 0.121))
    return rig(
      (t, u) => {
        const x = (nut.position.z = 2.058 * (u - 0.5))
        shaft.rotation.z = (-x * TAU) / lead
        for (const [i, o] of balls.entries())
          o.position.set(...orbit(mod((i * total) / count + (x * arc) / (2 * D) + 0.134, total)))
      },
      tag('回流器', nut, -H, 0, 0.274),
      tag('循环滚珠', balls[0], 0, 0, 0.137),
      tag('滚珠螺母', nut, 0.917, 0.733, 0, -1)
    )
  },
})
