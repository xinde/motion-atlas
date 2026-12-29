import {
  PI,
  TAU,
  cos,
  sin,
  group,
  bench,
  model,
  range,
  pick,
  round,
  pin,
  bore,
  disc,
  ring,
  tag,
  steel,
  iron,
  orange,
  dark,
} from '../lib/solid.js'
import { gear } from '../lib/gears.js'
import { lateral, gearbox } from '../lib/bevel.js'
import { bearing } from '../lib/transmission.js'

export default model({
  refs: [208],
  cat: '齿轮',
  facets: { motion: ['旋转 → 旋转'], purpose: ['变速'], scene: ['工业传动', '机床'] },
  title: '多圈销齿变速盘',
  type: '换接销圈 → 分档变速',
  desc: '沿输出轴移动小齿轮，让它对准不同半径上的销钉。越向外，每圈经过的销钉越多。',
  detail: '盘面上各排的圆周销距相同。小齿轮沿轴向换挡后，输出与输入的转速比由所选圈的销数除以小齿轮齿数决定。',
  english: {
    title: 'Multi-row pin disc',
    summary:
      'Slide the pinion along its shaft to select a ring of pins. Rings farther out carry more pins per revolution.',
    detail:
      'Every row has the same circumferential pitch. Once the pinion is in position, divide the selected ring’s pin count by the number of pinion teeth to get the output speed relative to the input.',
  },
  controls: [pick('接合位置', ['内圈', '中圈', '外圈'], 1), range('小轮齿数', 10, 15, 1, 12, ' 齿')],

  build(g, [k, n]) {
    const R = [14, 26, 38],
      m = 0.113,
      r = (n * m) / 2,
      h = -2.078
    bench(g, h, 7.893, 5.328)
    const diskRoot = gearbox(g, -0.679, -0.365)
    pin(diskRoot, 0, 0, h + 0.365, 0.182)
    ring(diskRoot, dark, 0, 0, -1.046, 0.371, bore, 1.29)
    const disk = group(diskRoot)
    ring(disk, iron, 0, 0, -0.253, 2.41, bore, 0.236, 0.018)
    R.forEach((N, i) => {
      for (let j = 0; j < N; j++) {
        const a = (j * TAU) / N
        disc(
          disk,
          k === i ? orange : steel,
          ((N * m) / 2) * cos(a),
          ((N * m) / 2) * sin(a),
          -0.034,
          0.051,
          0.234,
          18
        )
      }
    })
    const axis = lateral(diskRoot)
    const out = gear(axis, -r, 0, (R[k] * m) / 2, n, m, orange, { width: 0.173, d: 0.258, add: 0.739 })
    pin(axis, -r, 0, 0.226, 4.318)
    bearing(g, 3.167, r - 0.365, h)
    return {
      move(t) {
        disk.rotation.z = t
        out.rotation.z = PI / n + (t * R[k]) / n
      },
      labels: [tag('销盘', disk, -1.503, 0, -0.09, -1), tag('滑移齿轮', out, 0, 0, 0.217)],
      metric: '所选销数 ' + R[k] + ' · 速比 ' + round(R[k] / n, 3),
    }
  },
})
