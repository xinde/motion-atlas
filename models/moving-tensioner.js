import { model, range, bench, post, pulley, arm, pin, tag, steel, orange, iron, brass } from '../lib/solid.js'
import { band } from '../lib/bands.js'

export default model({
  refs: [5],
  cat: '带传动',
  facets: {
    motion: ['旋转 → 旋转', '触发 → 启停'],
    purpose: ['张紧', '离合'],
    scene: ['工业传动', '输送设备'],
    also: ['离合'],
  },
  title: '活动张紧轮',
  type: '压紧带面 → 接通传动',
  desc: '中间的张紧轮压向皮带，增大两端带轮的包角。把压入量归零，观察从动轮停下。',
  detail:
    '张紧轮从带背面压入，方向与两端带轮相反。松开时示意带面与主动轮打滑。这里直接比较接合和松开两种工况，忽略带的弹性伸长和滑转过渡。',
  english: {
    title: 'Moving tensioner',
    summary:
      'The tensioner increases belt wrap on both pulleys. Set its travel to zero and watch the output stop.',
    detail:
      'The tensioner presses on the back of the belt and turns opposite to both end pulleys. When released, the belt slips on the driver. The model compares engaged and released states directly, omitting elastic stretch and gradual slip.',
  },
  controls: [range('压入量', 0, 0.85, 0.01, 0.54), range('张紧轮半径', 0.34, 0.56, 0.01, 0.42)],

  build(g, [lift, r]) {
    const R = 1.067,
      y = -R - r - 0.069 + lift - (lift ? 0 : 0.091),
      h = -2.772
    bench(g, h, 7.54, 3.216)
    const wheels = [-2.345, 2.345].map((x, i) => {
      post(g, x, 0, h, -0.832, 0.366)
      return pulley(g, x, 0, 0, R, i ? iron : orange, 0.493)
    })
    const x0 = -1.045
    post(g, x0, -1.95, h, -1.236, 0.361, 0.104, 0.195, 0.246)
    const lever = arm(g, steel, Math.hypot(x0, y + 1.95), -0.642, 0.195, 0.164)
    lever.position.set(x0, -1.95, -0.642)
    lever.rotation.z = Math.atan2(y + 1.95, -x0)
    pin(g, 0, y, -0.763, 0.346)
    const tensioner = pulley(g, 0, y, 0, r, brass, 0.486, 0)
    band(g, [[-2.345, 0, R], ...(lift ? [[0, y, -r]] : []), [2.345, 0, R]])
    return {
      move(t) {
        wheels[0].rotation.z = t
        wheels[1].rotation.z = lift ? t : 0
        tensioner.rotation.z = lift ? (-t * R) / r : 0
      },
      labels: [tag('张紧轮', tensioner, 0, 0, 0.389, -1, 1), tag('从动轮', wheels[1], 0, 0, 0.45)],
      metric: lift ? '传动已接合' : '松开 · 空转',
    }
  },
})
