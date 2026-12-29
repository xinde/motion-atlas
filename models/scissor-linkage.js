import {
  deg,
  sin,
  cos,
  place,
  face,
  arm,
  pin,
  group,
  box,
  bench,
  post,
  tag,
  model,
  range,
  iron,
  orange,
  steel,
  dark,
  paint,
} from '../lib/solid.js'

export default model({
  refs: [144],
  cat: '连杆',
  facets: { motion: ['直线 → 直线'], purpose: ['行程调节', '升降'], scene: ['起重搬运', '建筑与家具'] },
  title: '剪叉伸缩机构',
  type: '短距推动 → 长距伸缩',
  desc: '一组交叉连杆的开合，会让所有剪叉同步改变夹角。最远端的位移随着节数增加。',
  detail:
    '把每一节的中点和两端铰接起来，杆长便强制各节保持相同的开度。输入端推动第一道关节，末端移动量是它的若干倍。试着把节数从两节增加到六节。',
  english: {
    title: 'Scissor linkage',
    summary:
      'Open one pair of crossed links and every stage opens with it. More stages give the far end greater travel.',
    detail:
      'Pins at the midpoint and ends of each pair force all stages to open equally. The input moves the first joint and the far end travels a multiple of that distance. Try increasing the stage count from two to six.',
    keywords: 'lazy tongs|scissor lift|scissor jack',
  },
  controls: [range('剪叉节数', 2, 6, 1, 4, ' 节'), range('交叉杆长', 1.236, 2.122, 0.002, 1.834)],
  angle: 224,
  keywords: '懒人钳 伸缩架 千斤顶',
  build(g, [n, L]) {
    const B = -1.551,
      W = n * L * 0.814,
      x = -W / 2
    bench(g, B, W + 1.29, 2.378)
    const c = group(g)
    post(g, x, 0, B, -0.761, 0.506, 0.07)
    const links = [],
      pins = []
    for (let i = 0; i < n; i++) {
      const pair = [-1, 1].map(j =>
        arm(c, j === 1 ? steel : i === 0 ? orange : iron, L * 0.5, 0.162 * j, 0.124, 0.126, {
          holes: [
            [0, 0, 0.079],
            [L * 0.5, 0, 0.079],
          ],
          bush: false,
          flat: true,
        })
      )
      const cross = [-1, 1].map(j =>
        arm(c, j === 1 ? steel : i === 0 ? orange : iron, L * 0.5, 0.162 * j, 0.124, 0.126, {
          holes: [
            [0, 0, 0.079],
            [L * 0.5, 0, 0.079],
          ],
          bush: false,
          flat: true,
        })
      )
      links.push({ pair, cross })
      pins.push({
        mid: i === 0 ? null : pin(c, 0, 0, -0.259, 0.285, 0.069),
        upper: pin(c, 0, 0, -0.259, 0.285, 0.069),
        lower: pin(c, 0, 0, -0.259, 0.285, 0.069),
      })
    }
    const end = pin(g, 0, 0, -0.247, 0.574, 0.067)
    const plate = group(g)
    box(plate, orange, 0, 0, 0.683, 0.368, 0.375, 0.192)
    box(plate, steel, 0, -0.505, 0.681, 0.189, 0.734, 0.218)
    box(plate, dark, 0, -0.973, 0.639, 0.758, 0.214, 0.541)
    box(g, iron, 0, -1.197, 0.631, W + 0.267, 0.219, 0.691)
    box(g, paint, 0, -1.397, 0.631, W + 0.061, 0.298, 0.467)
    return {
      move(t) {
        const a = (47.5 + 19.5 * sin(t)) * deg,
          D = L * cos(a),
          Y = L * 0.5 * sin(a)
        for (const [i, { pair, cross }] of links.entries()) {
          const A = [x + i * D, 0],
            B = [A[0] + D, 0]
          for (const [j, sgn] of [-1, 1].entries()) {
            const Q = [A[0] + D / 2, Y * sgn]
            face(pair[j], A, Q)
            face(cross[1 - j], Q, B)
            place(j ? pins[i].upper : pins[i].lower, Q)
          }
          if (i) place(pins[i].mid, A)
        }
        place(end, [x + n * D, 0])
        place(plate, [x + n * D, 0])
      },
      labels: [tag('固定端', g, x, 0, 0.591, -1), tag('移动端', plate, 0, 0, 0.798)],
      metric: '末端与首节位移比 ' + n + ' ∶ 1',
    }
  },
})
