import {
  model,
  range,
  orange,
  iron,
  box,
  steel,
  brass,
  teal,
  disc,
  paint,
  group,
  polygon,
  dark,
  mod,
  TAU,
  smooth,
  phase,
  deg,
  PI,
  sin,
  tag,
} from '../lib/solid.js'
import { panel, blade, rubber, span, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 97,
  modern: true,
  cat: '棘轮',
  facets: { motion: ['摆动 → 直线', '往复 → 步进'], purpose: ['锁定与释放', '夹紧'], scene: ['手动工具'] },
  title: '全行程棘轮压线钳',
  type: '摆动 → 直线',
  desc: '闭合过程中不允许中途张开，走完整个行程后棘爪才复位。',
  detail:
    '闭合过程中棘爪逐齿让位。手柄到达终端后凸肩把棘爪抬起，回程保持旁路，回到开放位置再扣入。往回拖动时间轴可检查解锁次序。',
  english: {
    title: 'Full-cycle crimper',
    summary: 'A ratchet enforces a full crimp stroke before opening.',
    detail:
      'The pawl rides over the rack teeth during closure. An end cam lifts the pawl and holds it open on return. The pawl resets only when the jaws are open.',
  },
  keywords: '释放角 压模行程',
  angle: 158,
  controls: [range('释放角', 21, 38, 1, 32, '°'), range('压模行程', 0.44, 0.84, 0.02, 0.68)],
  build(g, [release, stroke]) {
    panel(g, 7.374, 4.631)
    const pivot = [-0.739, 0]
    const handles = [-1, 1].map(s => {
      const z = s < 0 ? 0.158 : 0.432
      const h = blade(g, s > 0 ? orange : iron, ...pivot, z, 3.69, 0.319, 0.193)
      box(h, rubber, 2.683, 0, 0.004, 1.851, 0.482, 0.213)
      const die = box(g, steel, -1.996, 0, 0.191, 0.853, 0.494, 0.319)
      box(die, brass, 0, s * 0.247, 0.031, 0.532, 0.081, 0.321)
      const arm = span(g, s < 0 ? teal : orange, s < 0 ? 0.777 : 0.959, 0.206, 0.14)
      disc(die, brass, 0, 0, s < 0 ? 0.334 : 0.424, 0.11, s < 0 ? 0.304 : 0.48)
      return { h, die, arm, s }
    })
    box(g, paint, -2.814, 0, 0.146, 0.601, 3.553, 0.241)
    disc(g, brass, ...pivot, 0.318, 0.136, 0.013)
    const rack = group(g, 0.715, 0, 0.735)
    for (let i = 0; i < 7; i++)
      polygon(
        rack,
        brass,
        [
          [0.021, i * 0.159 - 0.532],
          [0.25, i * 0.159 - 0.479],
          [0.021, i * 0.159 - 0.398],
        ],
        0,
        0.123
      )
    box(rack, iron, -0.113, 0, 0, 0.263, 1.381, 0.159)
    const pawl = blade(g, teal, 1.499, 0.114, 0.909, 0.585, 0.142, 0.143)
    disc(g, iron, 1.499, 0.114, 0.72, 0.152, 0.219)
    box(g, steel, 0.362, 0.051, 0.632, 2.391, 0.209, 0.046)
    disc(g, iron, -0.739, 0, 0.643, 0.142, 0.076)
    box(g, dark, 1.106, 0.02, 0.673, 0.158, 0.707, 0.11)

    return rig(
      t => {
        const phaseIn = mod(t) / TAU
        const h = smooth(phase(phaseIn, 0, 0.468)) - smooth(phase(phaseIn, 0.602, 0.958))
        const off = smooth(phase(phaseIn, 0.431, 0.526)) - smooth(phase(phaseIn, 0.915, 1))
        handles.forEach(({ h: o, die, s, arm }) => {
          o.rotation.z = s * (0.067 + release * deg * (1 - h) * 0.749)
          die.position.y = -s * (0.324 + (1 - h) * stroke)
          arm.between(...pivot, -1.996, die.position.y)
        })
        rack.position.y = 0.435 - 0.878 * h
        pawl.rotation.z = PI - 0.714 * off + 0.171 * (1 - off) * sin(TAU * h * 6)
      },
      tag('止逆棘爪', pawl, 0.423, 0, 0.136),
      tag('压模', handles[0].die, 0, 0, 0.193, -1),
      tag('棘齿条', rack, 0.079, -0.369, 0.118, 1, 1)
    )
  },
})
