import { max, model, range, round, bench, post, tag, steel, orange, iron } from '../lib/solid.js'
import { gear, meshAngle } from '../lib/gears.js'

export default model({
  refs: [],
  cat: '齿轮',
  facets: {
    motion: ['旋转 → 旋转'],
    purpose: ['动力传递', '换向'],
    scene: ['工业传动', '机床'],
    also: ['轮系'],
  },
  title: '惰轮传动',
  type: '旋转运动 → 同向旋转',
  desc: '两只外齿轮中间加一只惰轮，经过两次反向，输出轮与输入轮同向。',
  detail:
    '改变中间轮的齿数，它的转速随之改变，输入与输出的速比却保持不变。试着固定两端齿数，从正面比较三个定位点。',
  english: {
    title: 'Idler gear train',
    summary:
      'An idler between two external gears reverses the drive twice, so input and output turn the same way.',
    detail:
      'Changing the tooth count of the idler changes its speed while the overall ratio stays constant. Leave both end gears unchanged and compare the three marks in front view.',
  },
  controls: [range('中间轮齿数', 12, 24, 1, 14, ' 齿'), range('输出轮齿数', 14, 30, 1, 20, ' 齿')],
  legacy: 12,
  build(g, [n, N]) {
    const m = 8 / (20 + n + N),
      a = (n * m) / 2,
      L = 10 * m,
      R = (N * m) / 2,
      h = -max(a, L, R) - 0.26
    bench(g, h, 8.64)
    const [l, c, r] = [-4 + L, L - R, 4 - R].map((x, i) => {
      post(g, x, 0, h, -0.76, 0.271)
      return gear(g, x, 0, 0, [20, n, N][i], m, [orange, steel, iron][i])
    })
    return {
      move(t) {
        l.rotation.z = t
        c.rotation.z = meshAngle(t, 20, n)
        r.rotation.z = meshAngle(c.rotation.z, n, N)
      },
      labels: [
        tag('主动轮', l, 0, 0, 0.35, -1),
        tag('惰轮', c, 0, 0, 0.35),
        tag('输出轮', r, 0, 0, 0.35, 1, 1),
      ],
      metric: '输出转速为输入的 ' + round(20 / N, 3) + ' 倍',
    }
  },
})
