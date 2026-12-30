import {
  model,
  range,
  bench,
  rodY,
  dark,
  group,
  teal,
  TAU,
  box,
  iron,
  orange,
  cos,
  sin,
  deg,
  sector,
  steel,
  PI,
  brass,
  tag,
} from '../lib/solid.js'
import { washerY, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 91,
  modern: true,
  cat: '夹持',
  facets: {
    motion: ['旋转 → 直线', '空间复合运动'],
    purpose: ['夹紧', '连接与紧固'],
    scene: ['手动工具', '机床'],
    also: ['螺旋'],
  },
  title: '手电钻三爪夹头',
  type: '旋转 → 直线',
  desc: '开合螺母驱动三根斜置带齿爪同步靠近轴线。',
  detail:
    '三根带齿夹爪沿相同斜率的导槽同步前进，爪端构成的内切圆随之缩小。调节斜率时可比较相同螺母转数下的闭合量。剖面省略螺母内螺纹。',
  english: {
    title: 'Drill chuck',
    summary: 'A rotating split nut advances three inclined jaws.',
    detail:
      'Each jaw follows a sloping guide. The inscribed opening shrinks as all three tips rise. Compare closure at different guide angles. The internal thread is omitted in this section.',
  },
  keywords: '爪孔倾角 螺母转角',
  angle: 88,
  controls: [range('爪孔倾角', 13, 23, 1, 18, '°'), range('螺母转数', 0.75, 2.25, 0.05, 1.75)],
  build(g, [incline, turns]) {
    bench(g, -2.103, 5.389, 4.536)
    rodY(g, dark, 0, -1.713, 0, 2.127, 0.718)
    const nut = group(g)
    washerY(nut, teal, 0, -0.722, 0, 2.117, 1.725, 1.174)
    for (let i = 0; i < 30; i++) {
      const a = (i * TAU) / 30
      box(
        nut,
        i ? iron : orange,
        2.119 * cos(a),
        -0.722,
        2.119 * sin(a),
        0.078,
        0.816,
        0.115,
        0.023
      ).rotation.y = -a
    }
    const jaws = []
    const a = incline * deg
    for (let k = 0; k < 3; k++) {
      const mount = group(g)
      mount.rotation.y = (k * TAU) / 3
      sector(mount, steel, 0, -0.335, 0, 1.686, 0.319, 0.414, TAU / 3 - 0.414, 1.947).rotation.x = PI / 2
      const slide = group(mount, 1.235, -0.463, 0)
      slide.rotation.z = a
      for (const s of [-1, 1]) box(slide, steel, 0, 0.411, s * 0.334, 0.345, 0.566, 0.344)
      const jaw = group(slide)
      box(jaw, k ? iron : orange, 0, 0.526, 0, 0.274, 2.396, 0.279)
      for (let i = 0; i < 10; i++) box(jaw, brass, 0.148, -0.616 + i * 0.123, 0, 0.092, 0.053, 0.304, 0.011)
      jaws.push(jaw)
    }
    return rig(
      (t, u) => {
        nut.rotation.y = turns * TAU * u
        for (const o of jaws) o.position.y = 0.328 * turns * u
      },
      tag('调节螺母', nut, 0, -0.622, 1.735),
      tag('斜置夹爪', jaws[0], 0, 1.577, 0.14, -1)
    )
  },
})
