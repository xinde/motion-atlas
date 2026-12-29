import {
  T,
  PI,
  TAU,
  deg,
  cos,
  sin,
  group,
  bench,
  ring,
  box,
  turned,
  rodX,
  model,
  range,
  tag,
  iron,
  steel,
  dark,
  orange,
  paint,
} from '../lib/solid.js'

export default model({
  refs: [249],
  cat: '联轴器',
  facets: {
    motion: ['空间复合运动', '摆动 → 摆动'],
    purpose: ['连接与紧固', '导向与支承'],
    scene: ['管道系统'],
    also: ['空间运动'],
  },
  title: '球面管接头',
  type: '球面转动 → 多向偏摆',
  desc: '球芯被两侧座圈包住，连接管可以绕同一球心向不同方向倾斜。',
  detail:
    '调节最大摆角后，从轴向观察管端扫过的圆。壳体前方留出剖口，便于查看球形接触面。接头仅示意几何自由度，不涉及密封性能。',
  english: {
    title: 'Ball joint pipe coupling',
    summary:
      'Two seats capture the ball. The attached pipe can tilt in different directions about the same center.',
    detail:
      'Change the maximum tilt and look along the axis to see the circle swept by the pipe end. A cutaway at the front exposes the spherical contact surfaces. The model shows freedom of movement and makes no prediction about sealing.',
  },
  controls: [range('倾斜角', 4, 31, 1, 23, '°'), range('球半径', 0.859, 1.189, 0.005, 1.029)],

  build(g, [a, R]) {
    const h = -2.719
    bench(g, h, 4.946, 3.216)
    const core = group(g)
    const points = Array.from({ length: 61 }, (_, j) => {
      const phi = -PI / 2 + 0.329 + ((PI - 0.658) * j) / 60
      return [R * sin(phi), R * cos(phi)]
    })
    const y = R * sin(PI / 2 - 0.329)
    turned(core, orange, 0, 0, 0, points, 0.168, 82).rotation.x = -PI / 2
    ring(core, steel, 0, (2.941 + y) / 2, 0, 0.267, 0.162, 2.951 - y, 0.017).rotation.x = -PI / 2
    ring(core, orange, 0, 2.868, 0, 0.326, 0.19, 0.194).rotation.x = -PI / 2
    const sec = []
    for (const s of [1, -1])
      for (let i = 0; i <= 44; i++) {
        const phi = s * (i / 44 - 0.5) * 1.268
        const r = R + (s === 1 ? 0.022 : 0.184)
        sec.push(new T.Vector2(r * cos(phi), r * sin(phi)))
      }
    sec.push(sec[0])
    const shape = new T.LatheGeometry(sec, 90, 0.622, TAU - 1.244)
    const casing = new T.Mesh(shape, iron)
    casing.castShadow = true
    g.add(casing)
    for (const s of [-1, 1]) {
      rodX(g, dark, s * (R + 0.313), 0, 0, 0.216, 0.432)
      box(g, paint, s * (R + 0.41), h / 2 - 0.076, 0, 0.214, -h - 0.155, 0.341)
      box(g, dark, s * (R + 0.272), h + 0.333, 0, 0.279, 0.553, 0.551)
    }
    ring(g, steel, 0, (h - R - 0.064) / 2, 0, 0.366, 0.179, -h - R - 0.053).rotation.x = -PI / 2
    ring(g, dark, 0, h + 0.227, 0, 0.692, 0.161, 0.446).rotation.x = -PI / 2
    return {
      move(t) {
        core.rotation.order = 'YXZ'
        core.rotation.y = t
        core.rotation.x = a * deg
      },
      labels: [tag('球芯', core, 0.152, 0.164, R), tag('座圈', g, -R, 0.302, 0.208, -1)],
      metric: '摆动锥角 ' + 2 * a + '°',
    }
  },
})
