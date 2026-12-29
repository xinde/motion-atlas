import {
  PI,
  TAU,
  cos,
  sin,
  xy,
  group,
  bench,
  model,
  range,
  pick,
  round,
  post,
  bore,
  ring,
  path,
  hole,
  plate,
  tag,
  iron,
  orange,
  dark,
} from '../lib/solid.js'
import { centerline } from '../lib/pitch.js'

export default model({
  refs: [191, 209],
  cat: '齿轮',
  facets: { motion: ['旋转 → 旋转'], purpose: ['变速'], scene: ['工业传动', '钟表'] },
  title: '渐开螺线轮',
  type: '转角增加 → 速比渐变',
  desc: '沿着一周逐渐变大的半径滚动，两只非圆轮的传动比也随接触点改变。',
  detail:
    '这对扇形节线按互补半径生成，沿节线以相同的弧长间距布齿。图 209 只在局部保留轮齿。为展示轮径变化，本例留出端部换向余量，到达接缝前折返，省略原图的叉形引导件。',
  english: {
    title: 'Spiral wheels',
    summary:
      'The radius grows around each spiral wheel. As the contact point moves, the speed ratio changes with it.',
    detail:
      'The two pitch curves have complementary radii, with teeth spaced evenly by arc length. Fig. 209 retains teeth on only part of the profile. The model reverses just before the seam to leave clearance and omits the forked guide in the drawing.',
    aliases: { 191: 'Spiral speed variator', 209: 'Part-toothed wheels' },
  },
  controls: [range('速比变化', 1.36, 2.59, 0.003, 2.08), pick('表面', ['全段轮齿', '局部轮齿'])],
  aliases: { 191: '螺线变速轮', 209: '局部齿滚动轮' },
  presets: { 209: [1.96, 1] },
  angle: 86,
  build(g, [ratio, partial]) {
    const b = Math.log(ratio),
      D = 3.058,
      k = b / (ratio - 1)
    const ra = u => {
      const q = k * Math.exp(b * (1 - u / TAU))
      return (D * q) / (1 + q)
    }
    const rb = u => D / (1 + k + (b * u) / TAU)
    const h = -2.523,
      N = 42
    bench(g, h, 7.988)
    const [A, B] = [ra, rb].map((fn, j) => {
      const x = (j - 0.5) * D
      post(g, x, 0, h, -0.758, 0.348)
      const wheel = group(g, x, 0, 0),
        line = centerline(fn),
        a = []
      const pitch = line.L / N,
        m = pitch / PI
      for (let i = 0; i < N; i++) {
        const region = j ? i : N - 1 - i
        const hasTeeth = !partial || region < 12
        const seq = hasTeeth
          ? [
              [0, -1.05],
              [0.202, -1.05],
              [0.396, 0.665],
              [0.591, 0.665],
              [0.798, -1.05],
            ]
          : region < 15
            ? [
                [0, -1.141],
                [0.5, -1.141],
              ]
            : [
                [0, -0.07],
                [0.5, -0.07],
              ]
        for (const [f, z] of seq) {
          const s = (i + f + (j ? 0.5 : 0)) * pitch
          if (s >= line.L - 0.00001) continue
          const u = line.turn(s),
            p = line.at(u)
          a.push(xy(p.x, p.y, z * m, p.normal))
        }
      }
      const s = path(a)
      hole(s, 0, 0, bore)
      for (let i = 0; i < 5; i++) {
        const v = (TAU * (i + 0.5)) / 5,
          R = fn(v)
        hole(s, R * 0.558 * cos(v), R * 0.558 * sin(v), R * 0.173)
      }
      plate(wheel, j ? iron : orange, s, 0, 0, 0, 0.387, 0)
      ring(wheel, dark, 0, 0, 0.231, 0.341, bore, 0.079)
      return wheel
    })
    return {
      move(t) {
        const u = 0.5 - 0.378 * cos(t),
          phi = (Math.exp(b * u) - 1) / (ratio - 1)
        A.rotation.z = TAU * u
        B.rotation.z = PI - TAU * phi
      },
      labels: [tag('输入轮', A, 0, 0, 0.407, -1), tag('从动轮', B, 0, 0, 0.407)],
      metric: '设计速比范围 ' + round(k) + ' ~ ' + round(k * ratio),
    }
  },
})
