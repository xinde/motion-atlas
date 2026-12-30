import {
  model,
  range,
  iron,
  teal,
  orange,
  brass,
  atan2,
  acos,
  hypot,
  cos,
  sin,
  sqrt,
  PI,
  TAU,
  tag,
} from '../lib/solid.js'
import { panel, drum, span, ceramic, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 14,
  modern: true,
  cat: '带传动',
  facets: { motion: ['旋转 → 旋转'], purpose: ['变速', '张紧'], scene: ['办公文具'] },
  title: '修正带差速收卷',
  type: '旋转 → 旋转',
  desc: '放卷盘越转越小，收卷盘变大，滑差件吸收速度差。',
  detail:
    '从满盘放出的带材经尖端折返，卷到另一盘。两盘增减的带材截面积相等，半径较小的一侧转得更快。滑差由两盘相对转角显示。',
  english: {
    title: 'Correction tape take-up',
    summary: 'As one reel fills, the other turns faster to keep the tape taut.',
    detail:
      'Transferred tape adds and removes equal cross-sectional areas. The changing radii set the relative speeds. The model rewinds during the return half of the cycle.',
  },
  keywords: '卷芯直径 带厚',
  angle: 91,
  controls: [range('卷芯半径', 0.38, 0.63, 0.01, 0.45), range('带厚', 0.017, 0.039, 0.002, 0.029)],
  build(g, [core, thick]) {
    panel(g, 7.5, 3.259)
    const out = drum(g, iron, -2.08, 0, 0.191, 1, 0.33)
    const input = drum(g, teal, 0.605, 0, 0.191, 1, 0.33)
    const tip = drum(g, orange, 3.155, -0.746, 0.166, 0.227, 0.32)
    const top = span(g, ceramic, 0.198, thick, 0.29)
    const bottom = span(g, ceramic, 0.198, thick, 0.29)
    const guide = drum(g, brass, 0.605, -1.376, 0.151, 0.131, 0.29)
    const end = span(g, ceramic, 0.198, thick, 0.29)
    function tangent(line, x, y, r, X, Y, R, side) {
      const a = atan2(Y - y, X - x) + side * acos((r - R) / hypot(X - x, Y - y))
      line.between(x + r * cos(a), y + r * sin(a), X + R * cos(a), Y + R * sin(a))
    }
    return rig(
      (t, u) => {
        const length = 83 * u
        const r = sqrt(1.142 ** 2 - (((length * thick) / PI) * (1.142 ** 2 - core ** 2)) / 1.062)
        const R = sqrt(core ** 2 + 1.142 ** 2 - r * r)
        out.scale.set(r, r, 1)
        input.scale.set(R, R, 1)
        out.rotation.z = (TAU * (1.142 - r)) / thick
        input.rotation.z = (TAU * (R - core)) / thick
        tip.rotation.z = length / 0.227
        guide.rotation.z = -length / 0.131
        const d = thick / 2 + 0.013
        tangent(top, 0.605, 0, R + d, 3.155, -0.746, 0.227 + d, 1)
        tangent(bottom, -2.08, 0, r + d, 0.605, -1.376, 0.131 + d, -1)
        tangent(end, 0.605, -1.376, 0.131 + d, 3.155, -0.746, 0.227 + d, -1)
      },
      tag('放卷盘', out, 0, 0, 0.25, -1),
      tag('收卷盘', input, 0, 0, 0.25),
      tag('涂带头', tip, 0, 0, 0.236, 1, 1)
    )
  },
})
