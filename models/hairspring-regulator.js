import {
  TAU,
  deg,
  sin,
  sqrt,
  xy,
  group,
  bench,
  post,
  tag,
  bore,
  pulley,
  disc,
  ring,
  box,
  model,
  range,
  round,
  orange,
  brass,
  steel,
  iron,
  dark,
} from '../lib/solid.js'
import { cord } from '../lib/bands.js'

export default model({
  refs: [318],
  cat: '钟表',
  facets: { motion: ['摆动 → 摆动'], purpose: ['计时', '调速与稳速'], scene: ['钟表'] },
  title: '游丝快慢针',
  type: '限位位置 → 振荡快慢',
  desc: '游丝内端跟着摆轴转，外端由快慢针限制。移动限位点，能改变参与振动的有效长度。',
  detail:
    '调节快慢针，观察游丝收紧和松开的周期。示例用平面螺旋线描述游丝，振动频率按相对长度的平方根倒数比较，不对应具体机芯的校准值。',
  english: {
    title: 'Hairspring regulator',
    summary:
      'The inner end of the hairspring turns with the balance staff. Moving the regulator changes the active length.',
    detail:
      'Move the regulator and watch how long the spring takes to wind and unwind. The model uses a flat spiral and compares frequencies using the inverse square root of relative length. The readings do not calibrate a particular watch movement.',
  },
  controls: [range('有效圈数', 3, 7, 0.25, 5, ' 圈'), range('摆动角度', 34, 159, 1, 114, '°')],

  build(g, [n, a]) {
    const h = -2.482
    bench(g, h, 5.611, 3.239)
    post(g, 0, 0, h, -1.16, 0.921)
    const b = pulley(g, 0, 0, -0.415, 1.941, iron, 0.211, 4)
    ring(b, brass, 0, 0, 0.378, 0.246, bore, 0.64)
    const spring = cord(g, brass, 0.024, 407)
    const outer = TAU * (n - 5) * 0.144 - 0.889
    const lever = group(g)
    lever.rotation.z = outer
    ring(lever, dark, 0, 0, 0.643, 0.338, bore, 0.106)
    box(lever, steel, 1.131, 0, 0.664, 2.183, 0.166, 0.117)
    for (const s of [-1, 1]) disc(lever, orange, 1.483 + s * 0.074, 0, 0.457, 0.037, 0.418)
    ring(g, dark, 0, 0, 0.021, 2.197, 2.082, 0.136)
    for (let i = 0; i <= 24; i++) {
      const u = (i - 12) * 0.144 - 0.889
      disc(g, i === 12 ? orange : brass, ...xy(0, 0, 2.131, u), 0.113, 0.032, 0.054)
    }
    box(g, dark, 0, -2.29, 0.024, 0.226, 0.379, 0.251)
    return {
      move(t) {
        const f = a * deg * sin(t * sqrt(5 / n))
        b.rotation.z = f
        spring.setPath(u => [...xy(0, 0, 0.271 + u * 1.212, outer + (u - 1) * (TAU * n - f)), 0.314])
      },
      labels: [tag('游丝', g, -0.792, 0.748, 0.319, -1), tag('快慢针', lever, 1.887, 0, 0.732)],
      metric: '相对频率 ' + round(sqrt(5 / n), 3) + '×',
    }
  },
})
