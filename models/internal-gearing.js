import {
  PI,
  model,
  range,
  bench,
  post,
  group,
  pin,
  pulley,
  ring,
  tag,
  orange,
  iron,
  dark,
  bore,
} from '../lib/solid.js'
import { gear, annulus } from '../lib/gears.js'

export default model({
  refs: [34],
  cat: '齿轮',
  facets: { motion: ['旋转 → 旋转'], purpose: ['减速', '动力传递'], scene: ['工业传动'] },
  title: '内啮合齿轮',
  type: '旋转运动 → 同向旋转',
  desc: '小齿轮沿着大齿圈内侧咬合，两轮绕各自固定的轴同向旋转。',
  detail:
    '从背面可以看到大齿圈通过端盘连接到中心轴。中心距等于两个节圆半径之差。注意改变齿数时，小齿轮轴的位置也必须跟着改变。',
  english: {
    title: 'Internal gearing',
    summary:
      'The pinion meshes with teeth inside a ring. Both gears turn in the same direction about fixed axes.',
    detail:
      'The rear view shows the plate connecting the ring to its central shaft. The center distance equals the difference between the two pitch radii. Change the tooth counts and watch the pinion axis move to maintain the mesh.',
  },
  controls: [range('内齿圈齿数', 46, 60, 2, 48, ' 齿'), range('小齿轮齿数', 14, 20, 1, 16, ' 齿')],

  build(g, [N, n]) {
    const R = 2.04,
      m = (2 * R) / N,
      d = R - (m * n) / 2
    bench(g, -2.54, 5.46, 3.618)
    post(g, 0, 0, -2.54, -1.232, 0.385)
    post(g, d, 0, -2.54, 1.014, 1.283)
    const rear = group(g)
    const big = annulus(rear, 0, 0, 0, N, m, iron)
    pulley(rear, 0, 0, -0.553, 2.237, iron, 0.16, 6)
    ring(rear, dark, 0, 0, -0.333, 2.272, 2.194, 0.291, 0.009)
    const small = gear(g, d, 0, 0, n, m, orange)
    pin(g, d, 0, -0.245, 0.844, bore - 0.012, 0)
    return {
      move(t) {
        rear.rotation.z = (t * n) / N - PI / N
        small.rotation.z = t
      },
      labels: [tag('内齿圈', big, -1.6, 1.509, 0.216, -1), tag('小齿轮', small, 0, 0, 0.31)],
      metric: '转速比 ' + n + ' ∶ ' + N,
    }
  },
})
