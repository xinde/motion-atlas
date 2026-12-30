import {
  model,
  range,
  paint,
  box,
  glass,
  group,
  iron,
  dark,
  brass,
  coil,
  steel,
  orange,
  smooth,
  phase,
  PI,
  deg,
  tag,
} from '../lib/solid.js'
import { panel, frame, stud, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 18,
  modern: true,
  cat: '弹性结构',
  facets: {
    motion: ['摆动 → 摆动', '直线 → 直线'],
    purpose: ['减振与缓冲', '导向与支承'],
    scene: ['日用器具'],
  },
  title: '眼镜弹簧铰链',
  type: '摆动 → 摆动',
  desc: '镜腿越过常开角时拉出滑块，松手后弹簧回正。',
  detail:
    '镜腿先绕主铰转动。超过直角后，铰座沿镜腿向外滑，压缩弹簧提供回正趋势。可以比较正常展开与过张时的座间距。',
  english: {
    title: 'Spectacle spring hinge',
    summary: 'The temple opens about its hinge, then pulls a sliding hinge block outward.',
    detail:
      'Extra travel compresses the spring after the temple passes a right angle. Preload sets the starting length. Compare the hinge gap before and after overtravel.',
  },
  keywords: '预压量 外张角',
  angle: 125,
  controls: [range('弹簧预压', 0.18, 0.64, 0.02, 0.34), range('外张角', 8, 26, 1, 18, '°')],
  build(g, [pre, angleMax]) {
    panel(g, 6.744, 6.264)
    frame(g, paint, -2.087, -0.258, 0.129, 1.947, 3.616, 0.19, 0.222)
    box(g, glass, -2.088, -0.262, 0.13, 1.602, 3.31, 0.069)
    const leg = group(g, -1.176, 1.351, 0.349)
    const tubeEnd = group(leg)
    box(tubeEnd, iron, 2.612, 0, 0, 2.217, 0.369, 0.192)
    box(tubeEnd, dark, 3.571, 0.174, 0, 1.085, 0.332, 0.212).rotation.z = 0.37
    box(leg, brass, 0.763, 0, 0, 1.46, 0.139, 0.156)
    stud(leg, 0, 0, 0.118, 0.103)
    const spring = coil(leg, steel, [0.2, 0, 0.283], [1, 0, 0.283], 0.125, 0.014, 7)
    box(leg, orange, 1.245, 0, 0.214, 0.134, 0.357, 0.222)
    box(tubeEnd, iron, 1.021, 0.152, 0, 1.051, 0.09, 0.153)
    const seat = box(tubeEnd, orange, 0.133, 0, 0.208, 0.096, 0.413, 0.237)
    seat.position.x = 0.133 + pre * 0.315
    box(tubeEnd, iron, 0.521, 0.163, 0, 0.637, 0.084, 0.159)
    return rig(
      (t, u) => {
        const v = smooth(phase(u, 0.69, 1)),
          shift = (0.475 * v * angleMax) / 26
        leg.rotation.z = -PI / 2 + (PI / 2) * smooth(phase(u, 0, 0.69)) + angleMax * deg * v
        tubeEnd.position.x = shift
        spring.join([0.216 + pre * 0.315 + shift, 0, 0.283], [1.142, 0, 0.283])
      },
      tag('弹性铰座', leg, 0.119, 0, 0.153, -1),
      tag('镜腿', tubeEnd, 2.993, 0.02, 0.135)
    )
  },
})
