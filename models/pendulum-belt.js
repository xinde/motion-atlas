import {
  model,
  range,
  group,
  pulley,
  orange,
  steel,
  brass,
  teal,
  pin,
  ring,
  iron,
  deg,
  sin,
  cos,
  tag,
} from '../lib/solid.js'
import { panel } from '../lib/assemblies/exhibit.js'
import { band } from '../lib/bands.js'
import { smallArm } from '../lib/assemblies/gear-board.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  classic: 99,
  classicTopic: 11,
  cat: '带传动',
  facets: {
    motion: ['旋转 → 旋转', '摆动 → 摆动'],
    purpose: ['运动合成', '变速'],
    scene: ['教学演示', '工业传动'],
  },
  title: '复带摆轴差动',
  type: '旋转 → 旋转',
  desc: '第二条带的轮轴随摆臂公转，输出自转还叠加了摆臂速度。',
  detail: '在摆臂坐标内按相对带速计算轮速，忽略带的厚度和打滑。',
  tryIt: ['调输出轮半径，看摆臂的影响何时最弱。', 'Which output radius cancels the arm contribution?'],
  reading: [
    {
      label: 'Artobolevsky № 3566 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=25985023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Pendulum belt differential',
    summary: 'The second belt orbits with its support arm.',
    detail: 'Pulley rates are computed relative to that arm. Belt thickness and slip are neglected.',
    keywords: '',
  },
  keywords: 'A3566 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('摆幅', 17, 49, 1, 38, '°'), range('输出轮半径', 0.35, 0.72, 0.01, 0.56)],
  build(g, [a, b]) {
    panel(g, 6.87, 5.48)
    const stage = group(g),
      A = [-2.31, 0],
      O = [0, 0],
      B = [2.2, 0]
    const first = pulley(g, ...A, 0.204, 0.743, orange, 0.24, 6, 0.073, false),
      pair = pulley(g, ...O, 0.204, 0.519, steel, 0.24, 6, 0.073, false)
    const second = pulley(stage, ...O, 0.609, 0.48, brass, 0.237, 5, 0.073, false),
      last = pulley(stage, ...B, 0.609, b, teal, 0.237, 5, 0.073, false)
    band(
      g,
      [
        [...A, 0.743],
        [...O, 0.519],
      ],
      0.204,
      0.176,
      0.05
    )
    band(
      stage,
      [
        [...O, 0.48],
        [...B, b],
      ],
      0.609,
      0.176,
      0.05
    )
    pin(g, ...O, 0, 1.047, 0.061)
    pin(g, ...A, 0, 0.361, 0.061)
    pin(stage, ...B, 0.451, 1.047, 0.061)
    ring(g, iron, 0, 0, 0.408, 0.183, 0.074, 0.156, 0.005)
    smallArm(stage, 2.2, 0.932, steel)
    let rate
    return measured(
      t => {
        const u = a * deg * sin(t),
          k = 0.743 / 0.519
        stage.rotation.z = u
        first.rotation.z = t
        pair.rotation.z = k * t
        second.rotation.z = k * t - u
        last.rotation.z = ((k * t - u) * 0.48) / b
        rate = (k * 0.48) / b + a * deg * cos(t) * (1 - 0.48 / b)
      },
      '瞬时速比值',
      () => rate,
      '',
      tag('输入带轮', first, 0, 0, 0.158, -1),
      tag('摆动轮轴', last, 0, 0, 0.368)
    )
  },
})
