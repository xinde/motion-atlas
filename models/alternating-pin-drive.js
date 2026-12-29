import {
  PI,
  TAU,
  cos,
  sin,
  asin,
  acos,
  hypot,
  mod,
  max,
  abs,
  floor,
  clamp,
  xy,
  range,
  model,
  group,
  bench,
  post,
  arm,
  disc,
  pulley,
  bore,
  tag,
  round,
  orange,
  iron,
  bright,
  brass,
} from '../lib/solid.js'

export default model({
  refs: [205],
  cat: '间歇',
  facets: { motion: ['旋转 → 间歇'], purpose: ['分度'], scene: ['自动化', '机床'] },
  title: '双面交替拨销轮',
  type: '两次拨动 → 步进两格',
  desc: '轮盘两面的销钉相互错开半个间距。小轴上的两只拨头也相差半圈，一只退出，另一只接着拨动。',
  detail:
    '从侧面看两条传动路径，它们各用独立的拨头和一排销。两路合计每一转步进两格。这里为拨销增加了轴向退让，避免空行程带动另一面。',
  english: {
    title: 'Alternating pin drive',
    summary:
      'Pins on opposite disc faces are staggered by half a pitch. Two drivers half a turn apart engage them in sequence.',
    detail:
      'Look from the side to distinguish the two drives. Each has its own finger and row of pins, giving two steps per revolution in all. The driving pins retract axially during their idle strokes to clear the opposite face.',
  },
  controls: [range('每面销数', 6, 12, 1, 8, ' 个'), range('销圆半径', 1.319, 1.919, 0.01, 1.579)],

  build(g, [N, R]) {
    const h = -2.412,
      r = 1.053,
      x = -1.904,
      D = R + r - 0.071,
      X = x + D,
      n = N * 2
    bench(g, h, 7.097, 3.859)
    post(g, x, 0, h, -1.44, 1.329)
    post(g, X, 0, h, -1.43, 0.693)
    const w = pulley(g, X, 0, 0, R + 0.116, iron, 0.274, 6)
    for (let i = 0; i < n; i++) {
      const p = xy(0, 0, R, (TAU * i) / n)
      disc(w, i % 2 ? brass : bright, ...p, (i % 2 ? 1 : -1) * 0.439, 0.079, 0.687)
    }
    const drives = [-1, 1].map((i, k) => {
      const p = group(g, x, 0, i * 1.086)
      arm(p, orange, r, 0, 0.189, 0.16, {
        holes: [
          [0, 0, bore],
          [r, 0, 0.12],
        ],
        bush: false,
      })
      const pin = disc(p, brass, r, 0, 0, 0.108, 0.422)
      return { p, pin, k, i }
    })
    const a = PI / n,
      b = asin((D * sin(a)) / r) - a
    function contact(u) {
      const d = hypot(D - r * cos(u), r * sin(u))
      return (
        PI -
        Math.atan2(r * sin(u), D - r * cos(u)) -
        acos(clamp((d * d + R * R - 0.198 ** 2) / (2 * d * R), -1, 1))
      )
    }
    return {
      move(t) {
        const c = floor((t + PI / 2) / PI),
          u = mod(t + PI / 2, PI) - PI / 2
        const phi =
          abs(u) <= b
            ? u
            : Math.sign(u) * (b + (max(0, abs(u) - b - 0.16) * (PI / 2 - b)) / (PI / 2 - b - 0.16))
        w.rotation.z = contact(clamp(u, -b, b)) - c * 2 * a
        drives.forEach(({ p, pin, k, i }) => {
          p.rotation.z = phi + (c - k) * PI
          pin.position.z = -i * (0.071 + 0.202 * clamp(1 - (abs(u) - b) / 0.16, 0, 1))
        })
      },
      labels: [tag('拨头', drives[1].p, r, 0, 0.169, -1), tag('交错销列', w, 0, 0, 0.722)],
      metric: '每圈前进 ' + round(360 / N, 1) + '°',
    }
  },
})
