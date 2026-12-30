import {
  model,
  range,
  ring,
  dark,
  group,
  PI,
  sector,
  steel,
  box,
  iron,
  disc,
  orange,
  xy,
  brass,
  teal,
  coil,
  mod,
  TAU,
  smooth,
  phase,
  min,
  tag,
} from '../lib/solid.js'
import { panel, rubber, span, blade, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 67,
  modern: true,
  cat: '棘轮',
  facets: {
    motion: ['往复 → 步进', '旋转 → 直线'],
    purpose: ['制动与止逆', '行程调节'],
    scene: ['汽车'],
    also: ['螺旋'],
  },
  title: '鼓刹间隙自调器',
  type: '往复 → 步进',
  desc: '制动蹄张开超过阈值后，拨爪把螺纹撑杆延长一格。',
  detail:
    '两蹄先克服间隙张开，超过设定节距时拨爪才能越过星形调节轮的一齿。回程撑杆伸长一格，限制两蹄复位距离。循环末尾还原初始磨耗以重放同一个动作。',
  english: {
    title: 'Drum brake adjuster',
    summary: 'A pawl advances the adjuster only when shoe travel exceeds the pitch.',
    detail:
      'The brake shoes expand first. Excess travel lets the pawl cross one tooth, extending the spacer on release. The last part of the cycle restores the initial wear for replay.',
  },
  keywords: '衬片磨耗 齿距',
  angle: 237,
  controls: [range('衬片磨耗', 0.04, 0.32, 0.01, 0.24), range('补偿节距', 0.08, 0.19, 0.01, 0.14)],
  build(g, [wear, pitch]) {
    panel(g, 5.438, 4.858)
    ring(g, dark, 0, 0, 0.141, 2.173, 1.939, 0.253)
    const shoes = [-1, 1].map(s => {
      const o = group(g),
        q = s < 0 ? PI : 0
      sector(o, steel, 0, 0, 0.137, 1.789 - wear, 1.217 - wear, q - 1.104, q + 1.104, 0.221)
      sector(o, rubber, 0, 0, 0.151, 1.918 - wear, 1.813 - wear, q - 1.031, q + 1.031, 0.227)
      box(o, iron, s * (1.337 - wear), 0.337, 0.325, 0.299, 0.937, 0.139)
      return o
    })
    const wheel = group(g, 0, 0.412, 0.636)
    disc(wheel, orange, 0, 0, 0, 0.292, 0.193)
    for (let i = 0; i < 10; i++)
      box(wheel, orange, ...xy(0, 0, 0.312, (i * PI) / 5), 0, 0.139, 0.098, 0.15, 0.011).rotation.z =
        (i * PI) / 5
    const bar = span(g, brass, 0.461, 0.159, 0.106)
    const lever = blade(g, teal, -0.355, -0.513, 0.896, 0.722, 0.146, 0.119)
    disc(g, iron, -0.355, -0.513, 0.421, 0.136, 0.802)
    disc(g, brass, 0, 0.412, 0.206, 0.169, 0.373)
    const spring = coil(g, steel, [-0.922, -0.215, 0.109], [0.922, -0.215, 0.109], 0.057, 0.022, 11)
    return rig(
      t => {
        const v = mod(t) / TAU
        const h = smooth(phase(v, 0, 0.382)) - smooth(phase(v, 0.542, 0.827))
        const take = wear > pitch ? smooth(phase(v, 0.526, 0.736)) - smooth(phase(v, 0.907, 0.996)) : 0
        const d = wear * h + 0.5 * pitch * take * (1 - h)
        const reach = 1.174 - wear + d
        shoes[0].position.x = -d
        shoes[1].position.x = d
        bar.between(-reach, 0.412, reach, 0.412)
        wheel.rotation.z = (-take * PI) / 5
        lever.rotation.z = 0.725 + 0.55 * h * min(1, wear / pitch)
        spring.join([-reach + 0.206, -0.215, 0.124], [reach - 0.206, -0.215, 0.124])
      },
      tag('星形调节轮', wheel, 0, 0, 0.135),
      tag('制动蹄', shoes[1], 1.312, -0.649, 0.242, 1, 1),
      tag('补偿拨爪', lever, 0.651, 0, 0.089, -1)
    )
  },
})
