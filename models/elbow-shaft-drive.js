import {
  model,
  range,
  bench,
  group,
  PI,
  T,
  TAU,
  hole,
  sin,
  cos,
  plate,
  teal,
  orange,
  disc,
  bright,
  ring,
  iron,
  box,
  steel,
  brass,
  ball,
  rodX,
  tag,
} from '../lib/solid.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  classic: 35,
  classicTopic: 5,
  cat: '联轴器',
  facets: {
    motion: ['空间复合运动', '旋转 → 旋转'],
    purpose: ['动力传递', '换向'],
    scene: ['教学演示', '工业传动'],
    also: ['空间运动'],
  },
  title: '直角弯杆无齿传动',
  type: '空间复合运动',
  desc: '相互垂直的两个转盘用直角弯杆穿接，沿轴向滑动就能同步转动。',
  detail:
    '两组孔分布在等大的圆上，成对孔的高度始终一致。每根弯杆的两端都能在孔中伸缩，以补偿转角引起的长度变化。',
  tryIt: [
    '转到俯视图，盯住一根弯杆，观察它在两个盘里各滑了多远。',
    'Look down on one elbow and compare how far it slides through the two plates.',
  ],
  reading: [
    { label: 'Elbow coupling', url: 'https://www.brcmcet.edu.in/downloads/files/n5e2bd1a9155c2.pdf#page=29' },
  ],
  english: {
    title: 'Elbow drive',
    summary: 'Right-angle rods slide through two perpendicular rotors to transmit rotation.',
    detail:
      'Matching holes on equal pitch circles stay at the same height. Each leg slides axially through its plate as the elbow moves.',
    keywords: 'gearless transmission',
  },
  keywords: '弯杆联轴器',
  angle: 27,
  viewDirection: [-5, 4, -6],
  controls: [range('弯杆数量', 3, 6, 1, 4), range('分布半径', 0.54, 0.78, 0.01, 0.68)],
  build(g, [n, r]) {
    bench(g, -1.22, 6.1, 6.1, 1.32, 1.32)
    const discs = []
    for (const side of [0, 1]) {
      const base = group(g)
      if (!side) base.rotation.y = PI / 2
      const wheel = group(base, 0, 0, 1.52),
        shape = new T.Shape()
      shape.absarc(0, 0, r + 0.194, 0, TAU)
      for (let i = 0; i < n; i++) hole(shape, -r * sin((i * TAU) / n), r * cos((i * TAU) / n), 0.082)
      plate(wheel, side ? teal : orange, shape, 0, 0, 0, 0.246, 0.008)
      disc(wheel, bright, 0, 0, 1.255, 0.143, 2.256)
      ring(base, iron, 0, 0, 3.636, 0.28, 0.157, 0.48, 0.008)
      box(base, iron, 0, -0.748, 3.636, 0.287, 0.944, 0.427)
      discs.push(wheel)
    }
    const rods = Array.from({ length: n }, (_, i) => {
      const elbow = group(g)
      const m = i ? steel : brass
      ball(elbow, m, 0, 0, 0, 0.069)
      rodX(elbow, m, 1.265, 0, 0, 0.062, 2.53)
      disc(elbow, m, 0, 0, 1.265, 0.062, 2.53)
      return elbow
    })
    return measured(
      t => {
        discs[0].rotation.z = t
        discs[1].rotation.z = -t
        rods.forEach((elbow, i) => {
          const a = t + (i * TAU) / n,
            x = r * sin(a)
          elbow.position.set(x, r * cos(a), x)
        })
      },
      '弯杆轴向位置',
      () => rods[0].position.x,
      '',
      tag('直角弯杆', rods[0], 0, 0, 0, -1),
      tag('输出转盘', discs[1], r, 0, 0.12)
    )
  },
})
