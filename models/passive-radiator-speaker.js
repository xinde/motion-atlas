import {
  model,
  range,
  bench,
  paint,
  box,
  dark,
  polygon,
  iron,
  ring,
  group,
  disc,
  teal,
  orange,
  steel,
  sin,
  atan2,
  hypot,
  xy,
  TAU,
  mix,
  PI,
  tag,
} from '../lib/solid.js'
import { frame, rubber, copper, rig } from '../lib/assemblies/exhibit.js'
import { gridSurface } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 179,
  modern: true,
  cat: '振动',
  facets: {
    motion: ['柔性变形', '机械运动 → 流体'],
    purpose: ['动力转换', '平衡与补偿'],
    scene: ['音响与电子'],
  },
  title: '音箱被动辐射器',
  type: '柔性变形',
  desc: '主动膜推动密闭空气，另一块无音圈配重膜出现相位滞后。',
  detail:
    '左膜片由音圈驱动，右膜片只带配重，通过封闭空气耦合。箱体容积改变空气弹性，配重改变被动膜的响应幅值与相位。位移放大显示，采用简化谐波响应。',
  english: {
    title: 'Passive radiator speaker',
    summary: 'Air in a sealed enclosure couples a powered driver to a passive radiator.',
    detail:
      'Only the left cone has a voice coil. Enclosure compliance and added moving mass set the amplitude and phase of the right radiator in an enlarged harmonic model.',
  },
  keywords: '箱体容积 附加质量',
  angle: 127,
  controls: [range('箱体相对容积', 0.52, 1.78, 0.02, 0.96), range('附加配重', 0.4, 1.84, 0.02, 1.2)],
  build(g, [volume, mass]) {
    const d = 1.408 + 0.824 * volume
    bench(g, -1.877, 7.587, d + 1.897, 0, -d / 2 + 0.187)
    frame(g, paint, 0, -0.049, -d / 2, 6.549, 3.609, 0.234, d)
    box(g, dark, 0, -0.047, -d, 6.293, 3.411, 0.103)
    const panel = polygon(
      g,
      iron,
      [
        [-3.248, -1.735],
        [3.248, -1.735],
        [3.248, 1.701],
        [-3.248, 1.701],
      ],
      0.093,
      0.186,
      [
        [-1.536, 0, 1.239],
        [1.536, 0, 1.239],
      ]
    )
    const cones = [-1, 1].map(s => {
      const x = s * 1.536
      ring(g, paint, x, 0, 0.214, 1.438, 1.245, 0.171)
      const surround = gridSurface(g, rubber, 14, 48)
      const cone = group(g, x, 0, 0)
      disc(cone, s > 0 ? teal : orange, 0, 0, 0, 0.904, 0.114)
      disc(cone, steel, 0, 0, 0.109, 0.314, 0.142)
      if (s > 0) disc(cone, dark, 0, 0, -0.092, 0.189 + 0.267 * mass, 0.098)
      else ring(cone, copper, 0, 0, -0.287, 0.538, 0.448, 0.448)
      return { x, cone, surround }
    })
    const k = 1 / volume
    return rig(
      t => {
        const a = 2.711 * t
        const h = 0.237 * sin(a),
          H = (-0.243 * k * sin(a - atan2(0.619, k - mass))) / hypot(k - mass, 0.619)
        cones.forEach(({ x, cone, surround }, i) => {
          const z = (cone.position.z = 0.249 + (i ? H : h))
          surround.reshape((v, w) => [
            ...xy(x, 0, 0.928 + 0.299 * v, w * TAU),
            mix(z, 0.229, v) + 0.077 * sin(PI * v),
          ])
        })
      },
      tag('主动膜', cones[0].cone, 0, 0.318, 0.167, -1),
      tag('被动辐射器', cones[1].cone, 0.112, 0.467, 0.179),
      tag('密闭箱体', panel, 0, 1.612, 0.166)
    )
  },
})
