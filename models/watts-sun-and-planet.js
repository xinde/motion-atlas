import {
  PI,
  sqrt,
  xy,
  group,
  model,
  range,
  bench,
  post,
  arm,
  pin,
  box,
  place,
  face,
  pulley,
  tag,
  iron,
  dark,
  orange,
  steel,
} from '../lib/solid.js'
import { gear } from '../lib/gears.js'

export default model({
  refs: [39],
  cat: '轮系',
  facets: { motion: ['直线 → 旋转'], purpose: ['增速', '动力转换'], scene: ['发动机'], also: ['齿轮', '连杆'] },
  title: '瓦特太阳行星机构',
  type: '连杆往复 → 飞轮旋转',
  desc: '行星轮与连杆刚性连接，绕太阳轮公转。两只轮齿数相等时，连杆往复一次，飞轮转两圈。',
  detail:
    '在行星轮上找一个标记。它只随连杆摆动，不像自由行星轮那样连续自转。连杆一个周期回到原始姿态，公转贡献的两圈运动便全部传给中心轴。',
  english: {
    title: 'Watt’s sun and planet',
    summary:
      'The planet is fixed to the connecting rod. With equal gears, one rod cycle turns the flywheel twice.',
    detail:
      'Follow a mark on the planet as it orbits the sun. The planet can only rock with the rod. Each cycle returns the rod to its starting angle, leaving the central shaft with two full turns from the orbit.',
  },
  controls: [range('曲柄半径', 1.16, 1.63, 0.01, 1.39), range('连杆长度', 3.08, 4.21, 0.01, 3.36)],

  build(g, [D, L]) {
    const n = 16,
      m = D / n,
      h = -2.771,
      x = -1.96
    bench(g, h, 9.683, 4.018)
    post(g, x, 0, h, -1.264, 0.56)
    const fly = pulley(g, x, 0, -0.718, 1.778, iron, 0.325)
    const sun = gear(g, x, 0, 0, n, m, steel),
      planet = gear(g, 0, 0, 0, n, m, orange)
    const crank = place(arm(g, iron, D, 0.389, 0.184, 0.141), [x, 0])
    pin(crank, D, 0, -0.678, 0.616)
    const connecting = arm(g, steel, L, 0.843, 0.201, 0.16)
    const a = group(g)
    box(a, orange, 0, 0, 1.446, 0.635, 0.497, 0.591)
    pin(a, 0, 0, 0.724, 1.154, 0.104, -1)
    box(g, dark, L + x, -0.44, 1.464, D * 2 + 1.128, 0.32, 0.704)
    for (const s of [-1, 1]) box(g, iron, L + x + s * D, (h - 0.55) / 2, 1.464, 0.29, -h - 0.55, 0.59)
    return {
      move(t) {
        const p = xy(x, 0, D, t),
          s = p[0] + sqrt(L * L - p[1] ** 2)
        face(connecting, p, [s, 0])
        a.position.x = s
        crank.rotation.z = t
        place(planet, p, connecting.rotation.z + PI / n)
        fly.rotation.z = sun.rotation.z = 2 * t - connecting.rotation.z
      },
      labels: [tag('太阳轮', sun, 0, 0, 0.282, -1), tag('行星轮', planet, 0, 0, 0.252)],
      metric: '每个周期输出 2 圈',
    }
  },
})
