import {
  PI,
  TAU,
  sin,
  cos,
  deg,
  hypot,
  xy,
  face,
  range,
  model,
  group,
  box,
  pin,
  disc,
  sector,
  bench,
  pulley,
  rodY,
  tag,
  orange,
  iron,
  dark,
  steel,
  brass,
} from '../lib/solid.js'
import { connecting } from '../lib/linkage.js'

export default model({
  refs: [411],
  cat: '量具',
  facets: {
    motion: ['状态变化 → 位移', '旋转 → 直线'],
    purpose: ['计数与测量', '轨迹绘制'],
    scene: ['测绘制图', '仪器仪表'],
  },
  title: '自记测斜车',
  type: '滚轮行进 → 坡度记录',
  desc: '车架随地面倾斜，悬锤仍然竖直。看悬锤相对刻度的位置怎样随坡度改变。',
  detail:
    '原图利用车轮传动带动记录纸，悬锤上的笔记录高低变化。这里用刻度盘和旋转的记录轮表示测量过程，省略卷纸和换纸机构。设置坡角后，车架与轨道保持同一倾角。',
  english: {
    title: 'Recording inclinometer',
    summary:
      'The carriage tilts with the track while the plumb bob stays vertical. Its position on the scale shows the slope.',
    detail:
      'In the original a wheel advances a paper strip while a pen on the pendulum records changes in elevation. Here a dial and a rotating recording wheel illustrate the measurement. The paper feed is omitted. Set the slope to tilt the track and carriage together.',
  },
  controls: [range('地面坡度', -24, 24, 1, 13, '°'), range('两轮轴距', 2.686, 4.09, 0.004, 3.682)],

  build(g, [a, d]) {
    const h = -3.462,
      r = d / TAU
    bench(g, h, 8.61, 3.395)
    const track = group(g),
      cart = group(track)
    track.rotation.z = a * deg
    box(track, iron, 0, -r - 0.146, 0, 8.521, 0.276, 1.724)
    for (const i of [-1, 1]) {
      const q = xy(0, 0, 2.614 * i, a * deg),
        Y = q[1] - (r + 0.281) / cos(a * deg)
      box(g, dark, q[0], (h + Y) / 2, 0, 0.237, Y - h, 0.701)
    }
    const wheels = [-1, 1].map(i => {
      const x = (i * d) / 2
      const wheel = pulley(cart, x, 0, 0, r, iron, 0.352, 5)
      const link = connecting(cart, steel, hypot(x, 2.227), -0.411)
      face(link, [x, 0], [0, 2.227])
      pin(cart, x, 0, -0.528, 0.287)
      return wheel
    })
    box(cart, dark, 0, 0, -0.421, d, 0.208, 0.18)
    sector(cart, brass, 0, 2.227, 0.203, 1.425, 1.256, -2.476, -0.668, 0.127)
    const pendulum = connecting(cart, orange, 2.056, 0.493)
    pendulum.position.y = 2.227
    pendulum.rotation.z = -PI / 2 - a * deg
    disc(pendulum, brass, 2.056, 0, 0.061, 0.255, 0.286)
    pin(cart, 0, 2.227, -0.556, 0.662)
    const recorder = pulley(cart, 0, 0.776, -0.116, 0.492, steel, 0.179, 0)
    rodY(cart, iron, 0, 0.45, -0.351, 0.075, 0.886)
    pin(cart, 0, 0.776, -0.414, 0.071)
    return {
      move(t) {
        const x = 1.216 * sin(t)
        cart.position.x = x
        wheels.forEach(w => (w.rotation.z = -x / r))
        recorder.rotation.z = (x * 2) / r
      },
      labels: [tag('悬锤', pendulum, 2.056, 0, 0.171, 1), tag('车轮', wheels[0], 0, 0, 0.188, -1)],
      metric: '轨道坡角 ' + a + '°',
    }
  },
})
