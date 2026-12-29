import {
  model,
  range,
  round,
  bench,
  post,
  pulley,
  ring,
  box,
  tag,
  iron,
  dark,
  orange,
  brass,
  steel,
  rodY,
  strut,
} from '../lib/solid.js'

export default model({
  refs: [244],
  cat: '量具',
  facets: {
    motion: ['状态变化 → 位移', '旋转 → 摆动'],
    purpose: ['计数与测量', '制动与止逆'],
    scene: ['发动机', '仪器仪表'],
    also: ['摩擦'],
  },
  title: '普朗尼制动测功器',
  type: '制动反力 → 转矩读数',
  desc: '抱住旋转的鼓轮，在长臂末端悬挂配重。杠杆平衡时，配重力矩就等于鼓轮的制动转矩。',
  detail:
    '转矩等于作用力乘垂直力臂。将砝码力或力臂调大，比较平衡所需的制动力矩。这里保持横杆水平，只展示平衡状态，不做载荷或温升计算。',
  english: {
    title: 'Prony brake',
    summary:
      'A brake grips the rotating drum. When the lever balances, the hanging weight’s moment equals the braking torque.',
    detail:
      'Torque equals force times the perpendicular moment arm. Increase the hanging force or the arm length to compare the torque needed for balance. The model holds the beam horizontal and shows equilibrium only, omitting load and temperature calculations.',
  },
  controls: [range('悬挂力', 2, 40, 1, 12, ' N'), range('力臂长度', 0.36, 0.86, 0.01, 0.63, ' m')],

  build(g, [force, L]) {
    const x = -2.042,
      h = -2.367,
      X = x + L * 6.687
    bench(g, h, 8.413, 3.011)
    post(g, x, 0, h, -0.903, 0.431)
    const wheel = pulley(g, x, 0, 0, 1.046, iron, 0.573)
    ring(g, dark, x, 0, 0, 1.236, 1.058, 0.385, 0.016)
    box(g, orange, (X + x - 1.041) / 2, 1.293, 0, X - x + 2.073, 0.212, 0.461)
    for (const i of [-1, 1]) {
      box(g, steel, x + 0.697 * i, 1.13, 0, 0.147, 0.553, 0.289)
      rodY(g, dark, x + 0.697 * i, 1.441, 0, 0.116, 0.096)
    }
    box(g, dark, X - 0.434, 0.011, -0.681, 0.255, 4.752, 0.337)
    for (const i of [-1, 1]) box(g, iron, X - 0.434, 1.298 + i * 0.303, -0.293, 0.296, 0.165, 0.889)
    rodY(g, steel, X, 0.364, 0, 0.043, 1.787)
    for (const u of [-0.578, 0.578]) strut(g, steel, [X, -0.512, 0], [X + u, -1.742, 0], 0.031)
    rodY(g, brass, X, -1.782, 0, 0.763, 0.109)
    rodY(g, dark, X, -1.689 + force * 0.011, 0, 0.365, 0.061 + force * 0.022)
    return {
      move(t) {
        wheel.rotation.z = t
      },
      labels: [tag('摩擦鼓', wheel, 0, 0, 0.516, -1), tag('砝码', g, X, -1.457, 0.361)],
      metric: '平衡转矩 ' + round(force * L) + ' N·m',
    }
  },
})
