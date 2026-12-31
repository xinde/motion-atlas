import {
  model,
  range,
  bench,
  group,
  T,
  V,
  strut,
  steel,
  iron,
  dark,
  disc,
  brass,
  ring,
  orange,
  teal,
  TAU,
  box,
  cos,
  sin,
  bright,
  ball,
  paint,
  deg,
  tag,
} from '../lib/solid.js'
import { visual } from '../lib/flow.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  curiosity: 23,
  cat: '振动',
  facets: {
    motion: ['旋转 → 旋转', '摆动 → 摆动'],
    purpose: ['平衡与补偿', '调速与稳速'],
    scene: ['机器人', '仪器仪表'],
  },
  title: '反作用轮平衡立方体',
  type: '旋转 → 旋转',
  desc: '立方框架只用一个角落地。三个互相垂直的飞轮改变转速，给框架施加反作用力矩。',
  detail:
    '以立角平衡附近的小角度方程计算补偿轮角。给定一个周期性的微小倾斜，把抵消重力和惯性的力矩分解到三个轮轴。模型从平衡附近起步，省略跃起动作、传感器与反馈控制器。',
  tryIt: [
    '保持扰动角不变，调小飞轮惯量占比，再看橙色轮上的标记。它转动的幅度为什么会变大？',
    'Keep the lean amplitude fixed and reduce wheel inertia. Compare the angular excursion of the mark on the orange wheel.',
  ],
  reading: [
    {
      label: 'ETH Zürich · Cubli',
      url: 'https://idsc.ethz.ch/research-dandrea/research-projects/archive/cubli.html',
    },
  ],
  english: {
    title: 'Reaction-wheel cube',
    summary: 'A cube stands on a corner while three reaction wheels change speed to oppose tilting.',
    detail:
      'A small-angle model near balance prescribes a slight periodic lean. Wheel rotation follows the torque required to counter gravity and inertia along each axis. Jumping, sensing and closed-loop control are omitted.',
    keywords: 'Cubli|reaction wheel',
  },
  keywords: '自平衡方块 飞轮 倒立摆',
  angle: 64,
  viewDirection: [-7, 8, 12],
  controls: [
    range('扰动角幅度', 2, 10, 0.5, 6),
    range('飞轮惯量占比', 0.018, 0.065, 0.001, 0.034),
    range('扰动频率比', 0.8, 1.8, 0.05, 1.2),
  ],
  build(g, [lean, inertia, frequency]) {
    bench(g, -2.503, 5.635, 5.334)
    const pivot = group(g, 0, -2.267, 0)
    const neutral = new T.Quaternion().setFromUnitVectors(V(1, 1, 1).normalize(), V(0, 1, 0))
    const L = 2.517
    const cube = group(pivot)
    cube.quaternion.copy(neutral)
    const basis = [V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)]
    const wheels = []
    for (let i = 0; i < 3; i++) {
      const u = basis[i],
        v = basis[(i + 1) % 3],
        w = basis[(i + 2) % 3]
      for (const a of [0, L])
        for (const b of [0, L]) {
          const p = v.clone().multiplyScalar(a).addScaledVector(w, b)
          strut(cube, steel, p.toArray(), p.clone().addScaledVector(u, L).toArray(), 0.085)
        }
      const o = group(cube)
      o.position
        .copy(v)
        .add(w)
        .multiplyScalar(L / 2)
        .addScaledVector(u, 0.061)
      o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(v, w, u))
      strut(o, iron, [-1.102, 1.102, 0.267], [1.102, -1.102, 0.267], 0.055)
      for (const s of [-1, 1])
        strut(o, dark, [s * 1.102, -s * 1.102, 0.267], [s * 1.24, -s * 1.24, 0.018], 0.066)
      disc(o, brass, 0, 0, 0.091, 0.136, 0.425)
      const flywheel = group(o)
      ring(flywheel, [orange, teal, iron][i], 0, 0, 0, 1.038, 0.811, 0.247)
      ring(flywheel, dark, 0, 0, 0, 0.279, 0.159, 0.207)
      for (let k = 0; k < 3; k++) {
        const a = (k * TAU) / 3
        box(flywheel, iron, 0.531 * cos(a), 0.531 * sin(a), 0, 0.59, 0.135, 0.103).rotation.z = a
      }
      disc(flywheel, bright, 0.933, 0, -0.145, 0.073, 0.057)
      wheels.push(flywheel)
    }
    for (const x of [0, L])
      for (const y of [0, L])
        for (const z of [0, L]) {
          ball(cube, paint, x, y, z, x + y + z ? 0.126 : 0.216)
        }
    const axis = visual(strut(g, brass, [0, -2.44, 0], [0, 2.458, 0], 0.013))
    const inv = neutral.clone().invert()
    return measured(
      t => {
        const a = t * frequency
        const tilt = V(sin(a), 0, 0.623 * sin(a * 2 + 0.377)).multiplyScalar(lean * deg)
        pivot.quaternion.setFromAxisAngle(tilt.clone().normalize(), tilt.length())
        const effort = V(
          tilt.x * (1 + 1 / frequency ** 2),
          0,
          tilt.z * (1 + 0.25 / frequency ** 2)
        ).applyQuaternion(inv)
        wheels.forEach((o, i) => (o.rotation.z = -effort.getComponent(i) / inertia))
      },
      '橙轮转角',
      () => wheels[0].rotation.z / deg,
      '°',
      tag('反作用飞轮', wheels[0], 0.892, 0, -0.162, -1),
      tag('角点支承', pivot, 0, 0, 0, 1, 1),
      tag('重力垂线', axis, 0, 0.493, 0)
    )
  },
})
