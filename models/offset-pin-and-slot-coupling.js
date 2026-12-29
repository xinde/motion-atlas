import {
  xy,
  face,
  place,
  bench,
  post,
  pin,
  bore,
  group,
  box,
  arm,
  slotted,
  ring,
  model,
  range,
  round,
  tag,
  steel,
  iron,
  paint,
  orange,
} from '../lib/solid.js'

export default model({
  refs: [220],
  cat: '联轴器',
  facets: { motion: ['旋转 → 旋转'], purpose: ['动力传递', '变速'], scene: ['工业传动'] },
  title: '平行偏轴槽形联轴器',
  type: '等速旋转 → 变速旋转',
  desc: '两根轴互相平行但中心错开。主动臂的销在另一根臂的槽内滑动，离轴心忽远忽近。',
  detail:
    '两个臂每次都同步完成一整圈，但只有在两根轴同轴时瞬时角速度才相等。调大偏置后，销靠近输出轴的一段更快。',
  english: {
    title: 'Offset pin-and-slot coupling',
    summary:
      'The shafts are parallel but offset. A pin on the driving arm slides along the other arm’s slot as the shafts turn.',
    detail:
      'Both arms complete a revolution in the same time. Their instantaneous speeds match throughout the turn only when their axes coincide. Increase the offset to see the output swing faster as the pin passes close to the output axis.',
  },
  controls: [range('偏心距离', 0.451, 0.93, 0.001, 0.74), range('臂长', 1.592, 2.155, 0.001, 1.88)],

  build(g, [d, L]) {
    const h = -L - d - 0.502
    bench(g, h, 6.342, 3.609)
    const x = -d / 2,
      X = d / 2
    post(g, x, 0, h, -1.119, 0.044)
    const seat = group(g, X, 0, 1.269)
    ring(seat, iron, 0, 0, 0, 0.374, bore, 0.385)
    box(seat, paint, 0, h * 0.5 - 0.128, 0, 0.458, -h - 0.255, 0.378)
    pin(g, X, 0, 0.443, 1.609)
    const driver = arm(g, orange, L, -0.173)
    const out = slotted(g, steel, L + d + 0.099, 0.675, 0.292, 0.213, L - d - 0.085, L + d + 0.061, 0.131)
    pin(driver, L, 0, 0.105, 1.083)
    return {
      move(t) {
        place(driver, [x, 0], t)
        face(out, [X, 0], xy(x, 0, L, t))
      },
      labels: [tag('主动臂', driver, L * 0.437, 0, 0.124, -1), tag('滑动销', driver, L, 0, 1.173)],
      metric: '力臂变化 ' + round(L - d) + ' ~ ' + round(L + d),
    }
  },
})
