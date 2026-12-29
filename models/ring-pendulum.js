import {
  PI,
  cos,
  asin,
  group,
  post,
  bench,
  bore,
  box,
  ring,
  disc,
  range,
  tag,
  model,
  orange,
  brass,
  dark,
  steel,
} from '../lib/solid.js'
import { beats, escapeWheel } from '../lib/clockwork.js'

export default model({
  refs: [290],
  cat: '擒纵',
  facets: {
    motion: ['往复 → 步进', '摆动 → 旋转'],
    purpose: ['计时', '锁定与释放'],
    scene: ['钟表'],
    also: ['钟表'],
  },
  title: '环摆擒纵',
  type: '环架摆动 → 左右放行',
  desc: '擒纵轮藏在摆动的圆环里，两侧挡销正对奇数个齿的两端，左右轮流放行。',
  detail:
    '观察环架的中心相对轮轴横移。奇数齿轮一侧正对齿尖时，对侧正好是齿槽。一个摆动周期内，左右各释放半个齿距。',
  english: {
    title: 'Ring pendulum',
    summary:
      'A ring swings around an escape wheel with an odd number of teeth. Pins on opposite sides release it in turn.',
    detail:
      'Watch the center of the ring shift sideways relative to the axle. With an odd tooth count, a tooth tip on one side faces a gap on the other. Each pin lets the wheel move half a pitch during a full swing.',
  },
  controls: [range('齿数', 7, 15, 2, 9, ' 齿'), range('悬点高度', 2.18, 2.979, 0.001, 2.486)],

  build(g, [n, H]) {
    const h = -3.062,
      R = 1.28
    bench(g, h, 4.717, 3.327)
    post(g, 0, 0, h, -1.161, 0.329)
    post(g, 0, H, h, -0.629, 0.921)
    const w = escapeWheel(g, 0, 0, 0, n, R)
    const p = group(g, 0, H, 0.276)
    ring(p, orange, 0, -H, 0, R + 0.689, R + 0.483, 0.213)
    ring(p, dark, 0, 0, 0, 0.223, bore, 0.212)
    box(p, dark, 0, (R + 0.493 - H) * 0.5, 0, 0.113, H - R - 0.78, 0.119)
    for (const i of [-1, 1]) {
      box(p, brass, i * (R + 0.304), -H, 0, 0.502, 0.109, 0.116)
      disc(p, steel, i * (R + 0.078), -H, -0.116, 0.056, 0.311)
    }
    box(p, dark, 0, -H - 2.127, 0, 0.107, 0.752, 0.136)
    disc(p, brass, 0, -H - 2.426, 0, 0.214, 0.267)
    return {
      move(t) {
        p.rotation.z = asin(0.197 / H) * cos(t)
        w.rotation.z = PI - PI / n + beats(t, n)
      },
      labels: [tag('环摆', p, -R - 0.58, -H, 0.136, -1), tag('擒纵轮', w, 0.477, 0.487, 0.157)],
    }
  },
})
