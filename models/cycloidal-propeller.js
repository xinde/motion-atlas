import {
  model,
  range,
  bench,
  rodY,
  iron,
  group,
  paint,
  steel,
  deg,
  V,
  cos,
  sin,
  ball,
  brass,
  polygon,
  teal,
  orange,
  PI,
  TAU,
  atan2,
  tag,
} from '../lib/solid.js'
import { washerY } from '../lib/assemblies/exhibit.js'
import { visual } from '../lib/flow.js'
import { ray, cyan, laser } from '../lib/assemblies/optics.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  curiosity: 15,
  cat: '船舶',
  facets: { motion: ['旋转 → 旋转', '旋转 → 摆动'], purpose: ['推进与操舵', '动力转换'], scene: ['船舶'] },
  title: '摆线全回转推进器',
  type: '旋转 → 旋转',
  desc: '直叶片一边绕主轴公转，一边轮流改变安装角。移动操纵点就能改变各片的摆角规律。',
  detail:
    '俯视时，每片叶弦的法线都指向同一个操纵点。这个点离开圆心后，叶片不再一直沿圆周切线排列。采用理想几何调角规律，未模拟船体运动和水流。',
  tryIt: [
    '俯视追踪橙色叶片。让操纵点靠近中心，再移到外侧，比较叶片相对切线的摆角。',
    'Look down at the orange blade. Move the control point near the center, then out toward the rim, and compare pitch relative to the tangent.',
  ],
  reading: [
    {
      label: 'Voith · Schneider propeller',
      url: 'https://www.voith.com/corp-en/drives-transmissions/voith-schneider-propeller-vsp.html',
    },
  ],
  english: {
    title: 'Cycloidal propeller',
    summary: 'A rotating carrier changes the pitch of each vertical blade once per orbit.',
    detail:
      'In this idealized pitch law, normals to the blade chords pass through one control point. Offsetting that point changes the blades’ angles relative to the local tangent. The model omits vessel and fluid dynamics.',
    keywords: 'Voith Schneider|VSP|cycloidal propulsion',
  },
  keywords: '福伊特 施耐德 直翼推进器 拖轮 全向推力',
  angle: 77,
  viewDirection: [4, 13, 8],
  controls: [
    range('操纵点偏距', 0.08, 0.96, 0.02, 0.76),
    range('操纵方向', -180, 180, 5, 35, '°'),
    range('直叶片数', 4, 6, 1, 5),
  ],
  build(g, [ecc, bearing, n]) {
    bench(g, -1.841, 6.351, 5.932)
    rodY(g, iron, 0, -1.607, 0, 0.937, 0.434)
    const disk = group(g)
    rodY(disk, paint, 0, -1.248, 0, 2.416, 0.268)
    washerY(disk, steel, 0, -1.094, 0, 2.382, 2.211, 0.057)
    const a = bearing * deg,
      R = 1.864
    const c = V(ecc * cos(a), 0.987, ecc * sin(a))
    const control = visual(ball(g, brass, ...c.toArray(), 0.119))
    const blades = []
    for (let i = 0; i < n; i++) {
      const o = group(g)
      rodY(o, brass, 0, -0.917, 0, 0.141, 0.164)
      const foil = polygon(
        o,
        i ? teal : orange,
        [
          [-0.544, 0],
          [-0.469, -0.109],
          [-0.217, -0.154],
          [0.61, -0.012],
          [0.61, 0.012],
          [-0.217, 0.154],
          [-0.469, 0.109],
        ],
        0,
        1.661,
        [],
        0.012
      )
      foil.rotation.x = -PI / 2
      rodY(o, steel, 0, 0.904, 0, 0.108, 0.127)
      blades.push({ o, line: ray(g, i ? cyan : laser, 0.011) })
    }
    let pitch
    return measured(
      t => {
        disk.rotation.y = -t
        blades.forEach(({ o, line }, i) => {
          const b = t + (TAU * i) / n,
            x = R * cos(b),
            z = R * sin(b)
          const normal = atan2(z - c.z, x - c.x)
          o.position.set(x, -0.082, z)
          o.rotation.y = -normal - PI / 2
          line.join([x, 0.987, z], c.toArray())
          if (i === 0) pitch = atan2(sin(normal - b), cos(normal - b)) / deg
        })
      },
      '标记叶片摆角',
      () => pitch,
      '°',
      tag('操纵点', control, 0, 0.092, 0, -1),
      tag('变距直叶', blades[0].o, 0.289, 0.445, 0.124),
      tag('主转盘', disk, -1.231, -1.128, 1.809, 1, 1)
    )
  },
})
