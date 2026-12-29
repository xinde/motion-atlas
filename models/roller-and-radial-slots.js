import {
  PI,
  TAU,
  sin,
  asin,
  xy,
  tag,
  model,
  range,
  group,
  bench,
  post,
  pin,
  bore,
  ring,
  polygon,
  arm,
  iron,
  steel,
  brass,
  orange,
} from '../lib/solid.js'

export default model({
  refs: [27],
  cat: '齿轮',
  facets: { motion: ['旋转 → 旋转'], purpose: ['减速', '动力传递'], scene: ['工业传动'] },
  title: '滚子径槽传动',
  type: '旋转运动 → 同向减速',
  desc: '三个等间距滚子轮流穿过圆盘中心，在六条径向槽中滑行，推动大盘转动。',
  detail:
    '每个滚子都在通过从动盘轴心的圆上运动。圆周角是相应圆心角的一半，因此带槽盘每次只转过输入角的一半。切到侧面，观察滚子怎样越过藏在背面的主轴。',
  english: {
    title: 'Roller and radial slots',
    summary:
      'Three equally spaced rollers pass through the center in turn, driving a disc with six radial slots.',
    detail:
      'Each roller follows a circle through the axis of the slotted disc. An inscribed angle is half the corresponding central angle, so the disc turns through half the input angle. From the side, see how the rollers clear the shaft behind the disc.',
  },
  controls: [range('滚子数', 3, 5, 1, 3, ' 个'), range('轴心距', 0.81, 1.15, 0.01, 1.02)],
  angle: 64,
  build(g, [n, d]) {
    const R = d * 2 + 0.172,
      h = -R - 0.249,
      x = -0.356
    bench(g, h, 2 * R + 1.226, 3.512)
    post(g, x, 0, h, -1.07, -0.221)
    post(g, x + d, 0, h, 1.09, 1.396)
    const disk = group(g, x, 0, 0)
    ring(disk, iron, 0, 0, -0.343, R, bore, 0.219, 0.017)
    const w = 0.131,
      a = PI / n,
      inner = w / sin(a / 2),
      u = asin(w / R)
    for (let i = 0; i < 2 * n; i++) {
      const phi = i * a
      const pts = [xy(0, 0, inner, phi + a / 2)]
      for (let j = 0; j <= 24; j++) pts.push(xy(0, 0, R, phi + u + ((a - 2 * u) * j) / 24))
      polygon(disk, i ? steel : brass, pts, -0.074, 0.334, [], 0.005)
    }
    const star = group(g, x + d, 0, 0.574)
    pin(g, x + d, 0, 0.387, 0.891, 0.104, 0)
    for (let i = 0; i < n; i++) {
      const u = (i * TAU) / n
      const lever = arm(star, orange, d, 0, 0.18, 0.167, { flat: true, bush: false })
      lever.rotation.z = u
      pin(lever, d, 0, -0.692, 0.105, 0.085)
      ring(lever, brass, d, 0, -0.376, 0.117, 0.094, 0.591, 0.003)
    }
    return {
      move(t) {
        star.rotation.z = t
        disk.rotation.z = t / 2
      },
      labels: [tag('滚子', star, d, 0, 0.147), tag('槽盘', disk, -1.36, -0.652, 0.1, -1)],
      metric: '输入 2 圈 · 输出 1 圈',
    }
  },
})
