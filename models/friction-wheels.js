import {
  max,
  round,
  tag,
  model,
  pick,
  range,
  bench,
  post,
  pulley,
  turned,
  iron,
  dark,
  orange,
  belt,
} from '../lib/solid.js'

export default model({
  refs: [32, 45],
  cat: '摩擦',
  facets: { motion: ['旋转 → 旋转'], purpose: ['动力传递', '换向'], scene: ['工业传动', '输送设备'] },
  title: '摩擦轮传动',
  type: '滚动接触 → 反向旋转',
  desc: '两只轮子的外圆靠摩擦传递运动。切换沟槽轮，从上方观察相互嵌合的轮缘。',
  detail:
    '两轮线速度相等时，大轮转得慢。图 45 在轮缘做出互补的 V 形沟槽，增加接触面。模型按中间半径示意传动比，不模拟沟槽内各处的微量滑移。',
  english: {
    title: 'Friction wheels',
    summary:
      'Friction between the rims transmits motion. Select grooved wheels and look down at the interlocking profiles.',
    detail:
      'At equal rim speed the larger wheel turns more slowly. In Fig. 45 matching V-grooves increase the contact area. The model uses the mean radius for the speed ratio and omits slight differences in slip across each groove.',
    aliases: { 32: 'Cylindrical friction wheels', 45: 'Grooved friction wheels' },
  },
  controls: [
    range('输入轮半径', 0.712, 1.622, 0.01, 1.192),
    range('输出轮半径', 1.033, 1.783, 0.01, 1.593),
    pick('轮缘', ['平面', 'V 形槽']),
  ],
  presets: { 45: [1.192, 1.593, 1] },
  aliases: { 32: '圆柱摩擦轮', 45: '沟槽摩擦轮' },
  build(g, [r, R, k]) {
    const h = -max(r, R) - 0.382
    bench(g, h, 2 * (r + R) + 0.724, 3.341)
    const wheels = [-R - 0.004, r + 0.004].map((x, i) => {
      const a = i ? R : r,
        w = k ? 1.173 : 0.708
      post(g, x, 0, h, -1.131, w / 2 + 0.104)
      const wheel = pulley(g, x, 0, 0, a - 0.139, i ? iron : orange, w, i ? 6 : 4)
      const shape = Array.from({ length: 13 }, (_, j) => [
        w * (j / 12 - 0.5),
        a + (k ? 0.093 : 0) * ((i + j) % 2 ? 1 : -1),
      ])
      turned(wheel, i ? dark : belt, 0, 0, 0, shape, a - 0.141, 96)
      return wheel
    })
    return {
      move(t) {
        wheels[0].rotation.z = t
        wheels[1].rotation.z = (-t * r) / R
      },
      labels: [tag('主动轮', wheels[0], 0, 0, 0.711, -1), tag('从动轮', wheels[1], 0, 0, 0.711)],
      metric: '转速比 ' + round(r / R, 3),
    }
  },
})
