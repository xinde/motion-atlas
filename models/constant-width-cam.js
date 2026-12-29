import {
  PI,
  TAU,
  cos,
  sin,
  sqrt,
  xy,
  group,
  bench,
  post,
  box,
  rodY,
  round,
  model,
  range,
  tag,
  orange,
  iron,
  bright,
  dark,
} from '../lib/solid.js'
import { cam, support, lifterStand } from '../lib/cam.js'

export default model({
  refs: [91, 135],
  cat: '凸轮',
  facets: { motion: ['旋转 → 直线'], purpose: ['往复驱动'], scene: ['自动化'] },
  title: '等宽三角凸轮',
  type: '连续转动 → 直线往复',
  desc: '三段圆弧围成的三角形夹在两块平板之间。改变转轴位置，观察滑框的行程和停留。',
  detail:
    '勒洛三角形在任一对平行支撑线之间的距离都一样。轴线偏离图形中心，滑框便随接触点上下起伏。两图合用等宽轮廓，用不同偏心量演示，图 91 的修形作了简化。',
  english: {
    title: 'Constant-width cam',
    summary:
      'Three circular arcs form a cam between two flat plates. Shift the axis to compare frame travel and dwell.',
    detail:
      'A Reuleaux triangle has the same width between parallel supporting lines in any direction. With the shaft off center, the frame rises and falls as contact moves. Both examples use the same constant-width profile at different offsets, simplifying the modified shape in Fig. 91.',
    aliases: { 91: 'Offset triangle cam', 135: 'Reuleaux triangle cam' },
    keywords: 'Reuleaux triangle|positive return',
  },
  controls: [range('偏心比例', 0, 65, 1, 32, '%'), range('等宽尺寸', 1.58, 2.238, 0.001, 1.876)],
  presets: { 135: [0, 1.876] },
  aliases: { 91: '偏轴三角凸轮', 135: '勒洛三角凸轮' },
  keywords: '莱洛三角形 Reuleaux 正回程',
  build(g, [v, W]) {
    const r = W / sqrt(3),
      e = (r * v) / 100,
      h = -2.421
    bench(g, h, 6.035, 2.798)
    post(g, 0, 0, h, -0.827, 0.341)
    const pts = []
    for (let i = 0; i < 3; i++) {
      const phi = (TAU * i) / 3
      const c = [r * cos(phi) - e, r * sin(phi)]
      for (let j = 0; j < 78; j++) pts.push(xy(...c, W, phi + (PI * 5) / 6 + (j * PI) / (78 * 3)))
    }
    const rotor = cam(g, 0, 0, 0, pts)
    rotor.children[2].position.x = -0.316
    const frame = group(g)
    const half = W / 2,
      L = r + 2 * e + 0.435
    for (const s of [-1, 1]) {
      box(frame, dark, 0, s * (half + 0.113), 0, L * 2, 0.216, 0.528)
      box(frame, iron, s * L, 0, 0, 0.173, W + 0.44, 0.445)
    }
    rodY(frame, bright, 0, half + 1.464, 0, 0.106, 2.492)
    rodY(frame, orange, 0, half + 2.693, 0, 0.236, 0.103)
    const head = half + 1.493
    lifterStand(g, 0, head, h, 0, -L - 0.349)
    return {
      move(t) {
        rotor.rotation.z = t
        frame.position.y = support(pts, PI / 2 - t) - half
      },
      labels: [tag('等宽凸轮', rotor, -0.537, 0, 0.214, -1), tag('滑框', frame, L, 0, 0.25)],
      metric: '平行板间距 ' + round(W + 0.01, 3),
    }
  },
})
