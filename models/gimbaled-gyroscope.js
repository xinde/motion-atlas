import {
  cos,
  sin,
  atan2,
  asin,
  group,
  model,
  range,
  deg,
  bench,
  bore,
  ball,
  box,
  ring,
  disc,
  rodX,
  rodY,
  tag,
  orange,
  dark,
  iron,
  bright,
  steel,
  brass,
} from '../lib/solid.js'

export default model({
  refs: [356],
  cat: '空间运动',
  facets: {
    motion: ['空间复合运动'],
    purpose: ['导向与支承', '平衡与补偿'],
    scene: ['仪器仪表', '船舶', '教学演示'],
  },
  title: '三环陀螺仪',
  type: '万向悬挂 → 转轴保持',
  desc: '外环随支座转动，两层正交转轴相互补偿。注意金色轴始终指向同一个空间方向。',
  detail:
    '中环绕外环的竖径转动，内环绕中环的横径转动。两层角度由指定轴向反求，演示理想无扰动时的定轴效果。调节指向角后，试着切到俯视观察。',
  english: {
    title: 'Gimbaled gyroscope',
    summary:
      'As the outer ring turns, two perpendicular pivots compensate. The gold shaft keeps pointing in the same direction.',
    detail:
      'The middle ring turns around the vertical diameter of the outer ring. The inner one turns around the horizontal diameter of the middle ring. The model solves both angles for a chosen shaft direction under ideal, undisturbed conditions. Change the tilt and try a top view.',
  },
  controls: [range('转轴偏角', 12, 68, 1, 41, '°'), range('转子倍率', 1, 9, 1, 6, '×')],

  build(g, [tilt, speed]) {
    const h = -2.724,
      R = 2.246
    bench(g, h, 5.422, 4.349)
    box(g, dark, 0, h + 0.211, 0, 0.65, 0.419, 0.671)
    // The outer cradle and its pedestal rotate together about the base normal.
    const outer = group(g),
      mid = group(outer),
      inner = group(mid),
      rotor = group(inner)
    ring(outer, dark, 0, 0, 0, R, R - 0.142, 0.173)
    ring(mid, steel, 0, 0, 0, 1.786, 1.644, 0.171)
    ring(inner, orange, 0, 0, 0, 1.346, 1.194, 0.176)
    for (const i of [-1, 1]) {
      rodY(outer, bright, 0, i * 1.998, 0, 0.076, 0.24)
      rodY(mid, brass, 0, i * 1.829, 0, 0.105, 0.091)
      rodX(mid, bright, i * 1.555, 0, 0, 0.073, 0.252)
      rodX(inner, brass, i * 1.367, 0, 0, 0.106, 0.119)
    }
    for (const i of [-1, 1]) {
      disc(g, iron, i * 0.354, -2.367, 0, 0.137, 0.29)
      disc(inner, brass, 0, i * 1.064, 0.495, 0.057, 0.882)
    }
    ball(rotor, iron, 0, 0, 0, 0.807)
    ring(rotor, bright, 0, 0, 0, 0.828, 0.799, 0.109, 0.009)
    disc(rotor, brass, 0, 0, 0, 0.096, 2.723)
    ball(rotor, orange, 0.582, 0, 0.555, 0.092)
    ring(inner, brass, 0, 0, 0, 1.192, 0.94, 0.127)
    for (const i of [-1, 1]) box(inner, brass, 0, i * 0.633, 0.941, 0.113, 1.012, 0.091)
    ring(inner, dark, 0, 0, 0.941, 0.18, bore, 0.164)
    return {
      move(t) {
        const a = tilt * deg
        outer.rotation.z = t
        mid.rotation.y = atan2(sin(a) * cos(t), cos(a))
        inner.rotation.x = asin(sin(a) * sin(t))
        rotor.rotation.z = t * speed
      },
      labels: [tag('转轴', inner, 0, 0, 1.363), tag('外环', outer, -2.17, 0, 0.095, -1)],
    }
  },
})
