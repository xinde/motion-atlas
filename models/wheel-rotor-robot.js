import {
  model,
  range,
  bench,
  rodY,
  dark,
  box,
  teal,
  paint,
  disc,
  iron,
  group,
  rodX,
  brass,
  bright,
  steel,
  ring,
  orange,
  PI,
  polygon,
  smooth,
  phase,
  deg,
  TAU,
  abs,
  tag,
} from '../lib/solid.js'
import { rubber } from '../lib/assemblies/exhibit.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  curiosity: 26,
  cat: '折展结构',
  facets: {
    motion: ['空间复合运动', '旋转 → 旋转'],
    purpose: ['推进与操舵', '切换与联锁'],
    scene: ['机器人', '公共交通'],
    also: ['传动轮'],
  },
  title: '轮桨转换机器人',
  type: '空间复合运动',
  desc: '轮胎内侧藏着螺旋桨。轮组从竖直翻到水平，原来的轮圈同时成为桨叶护圈。',
  detail:
    '示意架上，轮圈先滚动，停转后两侧模块分别向外翻平，内部桨叶再加速。四组相邻桨叶反向旋转。这里取多模态机器人的轮桨复用原理，简化了支链与动力切换，不模拟飞行。',
  tryIt: [
    '切到右侧看轮轴方向如何改变，再把角度设为 90°，俯看四组桨叶各自的转向。',
    'Watch the wheel axes from the side. Set 90° tilt and switch to Top view to compare all four propellers.',
  ],
  reading: [
    {
      label: 'Multi-Modal Mobility Morphobot · Nature Communications (2023)',
      url: 'https://doi.org/10.1038/s41467-023-39018-y',
    },
  ],
  english: {
    title: 'Wheel-to-rotor robot',
    summary: 'Each wheel doubles as a propeller shroud after turning over.',
    detail:
      'In this supported demonstration the wheels stop rolling before the modules tilt outward. Adjacent rotors then spin in opposite directions. The model isolates the multimodal wheel concept with simplified arms and omits flight dynamics.',
    keywords: 'Morphobot|M4 robot|multimodal robot',
  },
  keywords: '多模态 地空 变形机器人 轮式飞行',
  angle: 91,
  viewDirection: [5, 10, 11],
  controls: [
    range('轮桨翻转角', 56, 90, 1, 90, '°'),
    range('桨叶速比', 1.3, 3.7, 0.1, 2.5),
    range('开始翻转', 0.12, 0.34, 0.01, 0.24),
  ],
  build(g, [angle, speed, phaseIn]) {
    bench(g, -1.527, 7.694, 6.983)
    rodY(g, dark, 0, -0.898, 0, 0.609, 1.194)
    box(g, teal, 0, 0, 0, 3.314, 0.627, 1.239, 0.173)
    box(g, paint, 0, 0.301, 0, 1.831, 0.277, 1.064, 0.119)
    for (const s of [-1, 1]) disc(g, iron, s * 0.416, 0, 0, 0.137, 3.89)
    const modules = []
    for (const s of [-1, 1])
      for (const k of [-1, 1]) {
        const unit = group(g, s * 1.511, 0, k * 2.104)
        rodX(unit, brass, -s * 1.098, 0, 0, 0.121, 0.159)
        box(unit, bright, -s * 0.582, 0, k * 0.294, 1.206, 0.146, 0.14)
        box(unit, steel, -s * 1.113, 0, k * 0.139, 0.146, 0.161, 0.379)
        disc(unit, dark, 0, 0, k * 0.189, 0.17, 0.203)
        const wheel = group(unit)
        ring(wheel, rubber, 0, 0, 0, 0.939, 0.772, 0.321, 0.032)
        ring(wheel, steel, 0, 0, k * 0.165, 0.882, 0.771, 0.044, 0.008)
        disc(wheel, orange, 0.831, 0, k * 0.196, 0.042, 0.039)
        const fan = group(unit)
        disc(fan, brass, 0, 0, 0, 0.156, 0.141)
        for (const side of [-1, 1]) {
          const blade = group(fan)
          blade.rotation.z = side === 1 ? PI : 0
          polygon(
            blade,
            orange,
            [
              [0.076, -0.063],
              [0.584, -0.181],
              [0.721, -0.103],
              [0.694, 0.046],
              [0.194, 0.093],
            ],
            0,
            0.067,
            [],
            0.006
          ).rotation.x = 0.264
        }
        modules.push({ s, k, unit, wheel, fan })
      }
    return measured(
      (t, u) => {
        const lift = smooth(phase(u, phaseIn, 0.682))
        for (const { s, k, unit, wheel, fan } of modules) {
          unit.rotation.x = -k * lift * angle * deg
          wheel.rotation.z = TAU * smooth(phase(u, 0, phaseIn))
          fan.rotation.z = s * k * speed * TAU * smooth(phase(u, 0.665, 1))
        }
      },
      '模块翻转角',
      () => abs(modules[0].unit.rotation.x) / deg,
      '°',
      tag('轮圈护罩', modules[3].wheel, 0, 0.819, 0.18),
      tag('轮内桨', modules[1].fan, 0.456, 0, 0.121, -1),
      tag('翻转枢轴', g, 0.423, 0, 2.119, 1, 1)
    )
  },
})
