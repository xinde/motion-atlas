import {
  sin,
  model,
  range,
  round,
  group,
  bench,
  post,
  pin,
  pulley,
  box,
  tag,
  orange,
  iron,
  brass,
  paint,
  dark,
  steel,
  belt,
  rope,
  guide,
} from '../lib/solid.js'
import { routing, cord } from '../lib/bands.js'

// A counterweight keeps the cord length constant. The moving sheave height
// is solved by bisection instead of prescribing an unrelated sinusoid.
export default model({
  refs: [23],
  cat: '带传动',
  facets: {
    motion: ['直线 → 直线', '旋转 → 旋转'],
    purpose: ['张紧', '平衡与补偿'],
    scene: ['工业传动', '输送设备'],
  },
  title: '配重张紧机构',
  type: '带轮升降 → 自动张紧',
  desc: '右侧带轮改变高度时，配重牵引上面的带轮移动，收去多余的带长。',
  detail:
    '侧面的配重与张紧轮反向升降。尝试增大升降幅度，比较张紧轮与配重移动的距离。本例由固定带长反求张紧轮位置，忽略弹性。',
  english: {
    title: 'Gravity tensioner',
    summary:
      'As the right pulley rises and falls, a counterweight moves the top pulley to take up slack in the belt.',
    detail:
      'The counterweight moves opposite to the tensioner. Increase the vertical travel and compare how far each moves. The model finds the tensioner position by keeping the belt length constant and neglecting stretch.',
  },
  controls: [range('升降幅度', 0.15, 0.63, 0.01, 0.38), range('主轮半径', 0.62, 0.94, 0.01, 0.83)],

  build(g, [amp, R]) {
    const h = -2.658,
      x = -2.32,
      X = 1.193,
      y = 0.133,
      r = 0.576,
      k = 0.36
    bench(g, h, 7.563, 3.853)
    post(g, x, y, h, -0.853, 0.34)
    const main = pulley(g, x, y, 0, R, orange, 0.488)
    const slides = [0, X].map((u, i) => {
      box(g, dark, u, -0.105, -1.27, 0.2, 5.114, 0.202)
      const p = group(g, u, 0, 0)
      guide(p, 0, 0, -1.27, 0.462, 0.226, 0.226, 'y', iron, 0.08)
      pin(p, 0, 0, -1.079, 0.743)
      return { p, w: pulley(p, 0, 0, 0, i ? r : k, steel, 0.471, 4) }
    })
    const cable = cord(g, belt, 0.04, 196, 8, true)
    const ropes = cord(g, rope, 0.035, 94)
    box(g, paint, 1.426, 2.51, -1.273, 3.13, 0.2, 0.31)
    const rollers = [0.28, 2.746].map(u => {
      pin(g, u, 2.509, -1.168, 0.792)
      return pulley(g, u, 2.509, 0.588, 0.235, brass, 0.25, 0)
    })
    const load = group(g, 3.025, 0, 0.588)
    box(load, iron, 0, -0.376, 0, 0.524, 0.746, 0.54)
    box(load, orange, 0, -0.378, 0, 0.531, 0.165, 0.549)
    const circles = (u, v) => [
      [x, y, R],
      [X, v, r],
      [0, u, k],
    ]
    const len = (u, v) => routing(circles(u, v).map(([x, y, r]) => [x, y, r + 0.049])).L
    const target = len(1.04, -1.064)
    return {
      move(t) {
        const v = -1.064 + amp * sin(t)
        let a = 0.108,
          b = 2.011
        for (let i = 0; i < 18; i++) {
          const u = (a + b) / 2
          if (len(u, v) > target) b = u
          else a = u
        }
        slides[0].p.position.y = a
        slides[1].p.position.y = v
        main.rotation.z = t
        slides[1].w.rotation.z = (t * R) / r
        slides[0].w.rotation.z = (t * R) / k
        load.position.y = 0.951 - a
        cable.wrap(circles(a, v))
        rollers.forEach(o => (o.rotation.z = a / 0.279))
        ropes.wrap(
          [
            [0, a + 0.14, 0],
            [0.28, 2.509, -0.235],
            [2.746, 2.509, -0.235],
            [3.025, 0.956 - a, 0],
          ],
          0.588
        )
      },
      labels: [tag('张紧轮', slides[0].p, 0, 0, 0.773, -1), tag('配重', load, 0, -0.34, 0.281)],
      metric: '带长 ' + round(target),
    }
  },
})
