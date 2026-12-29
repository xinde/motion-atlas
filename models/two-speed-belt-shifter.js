import { model, range, pick, round, group, bench, post, pulley, tag, orange, iron, dark } from '../lib/solid.js'
import { band } from '../lib/bands.js'

export default model({
  refs: [60],
  cat: '带传动',
  facets: { motion: ['旋转 → 旋转'], purpose: ['变速', '离合'], scene: ['机床', '工业传动'] },
  title: '双带快慢换挡',
  type: '横移皮带 → 两档转速',
  desc: '两条带分别落在空套轮和固定轮上。只有连到固定轮的那一条会驱动输出轴。',
  detail:
    '从侧面观察右轴，最前和最后两只轮可以空转，中间两只与轴一起旋转。换挡时一条带移入空套轮，另一条带正好接上固定轮，输入轴保持原速。',
  english: {
    title: 'Two-speed belt shifter',
    summary:
      'One belt runs on a loose pulley and the other on a fixed pulley. Only the fixed pulley drives the output.',
    detail:
      'View the right shaft from the side. The front and rear pulleys turn freely, while the two middle pulleys turn with the shaft. As one belt shifts onto a loose pulley, the other moves onto a fixed one. Input speed stays constant.',
  },
  controls: [pick('挡位', ['慢挡', '快挡']), range('小轮半径', 0.48, 0.89, 0.01, 0.68)],

  build(g, [fast, r]) {
    const R = 1.18,
      y = -1.625
    bench(g, y, 6.942, 4.124)
    const A = group(g, -1.91),
      B = group(g, 1.91)
    for (const x of [-1.91, 1.91]) post(g, x, 0, y, -1.582, 1.264)
    pulley(A, 0, 0, 0.592, r, orange, 1.076, 0)
    pulley(A, 0, 0, -0.592, R, orange, 1.076, 5)
    const wheels = [-1, 1].map((i, k) => {
      const b = k ? R : r,
        a = k ? r : R
      pulley(B, 0, 0, i * 0.29, b, iron, 0.494, 4)
      const loose = pulley(g, B.position.x, 0, i * 0.875, b, dark, 0.491, 3)
      band(
        g,
        [
          [-1.91, 0, a],
          [1.91, 0, b],
        ],
        (k ? 1 : -1) * (fast !== k ? 0.29 : 0.875),
        0.274
      )
      return loose
    })
    return {
      move(t) {
        A.rotation.z = t
        B.rotation.z = t * (fast ? R / r : r / R)
        wheels[0].rotation.z = (t * R) / r
        wheels[1].rotation.z = (t * r) / R
      },
      labels: [tag('输入轴', A, 0, 0, 1.339, -1), tag('空套轮', wheels[1], 0, 0, 0.283)],
      metric: '速比 ' + round(fast ? R / r : r / R, 3),
    }
  },
})
