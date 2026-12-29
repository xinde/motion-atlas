import {
  T,
  PI,
  TAU,
  cos,
  sin,
  tan,
  group,
  bench,
  ring,
  disc,
  box,
  ball,
  mesh,
  model,
  range,
  round,
  tag,
  steel,
  orange,
  brass,
  dark,
  iron,
  bright,
  paint,
  deg,
} from '../lib/solid.js'

export default model({
  refs: [347],
  cat: '活塞',
  facets: {
    motion: ['空间复合运动', '旋转 → 直线'],
    purpose: ['动力转换', '往复驱动'],
    scene: ['发动机'],
    also: ['空间运动'],
  },
  title: '摆盘式发动机',
  type: '偏斜主轴 → 圆盘章动',
  desc: '圆盘的中心固定，盘缘却依次抬起和落下，像硬币将要倒下时的摆动。',
  detail:
    '两侧锥面给摆盘让出倾斜空间。这里用剖开的限位壳体和轴端曲柄展示章动，盘面上的圆点标示材料方向。未模拟蒸汽分配和密封。',
  english: {
    title: 'Wobble plate engine',
    summary:
      'The center of the disc stays fixed as its rim rises and falls in sequence, much like a coin about to topple.',
    detail:
      'Conical faces on both sides leave room for the disc to tilt. The cutaway housing and shaft-end cranks reveal the wobble, or nutation. A dot tracks a point on the disc. The model omits steam distribution and sealing.',
  },
  controls: [range('章动角', 8, 23, 1, 16, '°'), range('盘半径', 1.319, 1.791, 0.002, 1.593)],

  build(g, [angle, R]) {
    const h = -2.266,
      a = angle * deg
    bench(g, h, 5.486, 3.252)
    const holder = group(g)
    holder.rotation.y = PI / 2
    const rotor = group(holder),
      disk = group(rotor)
    disk.rotation.y = a
    ball(disk, brass, 0, 0, 0, 0.356)
    const plate = ring(disk, orange, 0, 0, 0, R, 0.364, 0.213, 0.029)
    disc(plate, dark, R * 0.757, 0, 0.107, 0.092, 0.008)
    disc(disk, bright, 0, 0, 0, 0.092, 4.352)
    for (const i of [-1, 1]) {
      const shape = new T.LatheGeometry(
        [
          new T.Vector2(0.352, i * (0.352 * tan(a) + 0.156)),
          new T.Vector2(R + 0.169, i * ((R + 0.169) * tan(a) + 0.156)),
          new T.Vector2(R + 0.169, i * ((R + 0.169) * tan(a) + 0.257)),
          new T.Vector2(0.352, i * (0.352 * tan(a) + 0.257)),
          new T.Vector2(0.352, i * (0.352 * tan(a) + 0.156)),
        ],
        64,
        0.84 + PI / 2,
        TAU - 1.68
      )
      const cover = mesh(holder, shape, iron)
      cover.rotation.x = PI / 2
      cover.rotation.z = PI
      box(g, paint, i * ((R + 0.169) * tan(a) + 0.214), (h - R - 0.139) / 2, 0, 0.209, -h - R - 0.139, 0.443)
      const z = i * 2.176 * cos(a),
        r = 2.176 * sin(a)
      ring(rotor, dark, 0, 0, z, r + 0.194, r + 0.132, 0.153)
      ring(holder, steel, 0, 0, z, r + 0.304, r + 0.207, 0.157, 0.009)
      box(g, dark, z, (h - r - 0.274) / 2, 0, 0.126, -h - r - 0.274, 0.312)
      box(rotor, steel, i * (2.176 * sin(a) + 0.067), 0, i * 2.176 * cos(a), 0.21, 0.136, 0.166)
    }
    return {
      move(t) {
        rotor.rotation.z = t
        plate.rotation.z = -t
      },
      labels: [tag('摆盘', plate, 0, R * 0.85, 0.138, -1), tag('斜轴', disk, 0, 0, 1.97)],
      metric: '盘缘升程 ' + round(2 * R * sin(a)),
    }
  },
})
