import {
  model,
  range,
  group,
  T,
  TAU,
  hole,
  plate,
  brass,
  teal,
  orange,
  disc,
  steel,
  pin,
  box,
  deg,
  max,
  sin,
  tag,
} from '../lib/solid.js'
import { panel } from '../lib/assemblies/exhibit.js'
import { crosshead } from '../lib/assemblies/follower-board.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  classic: 86,
  classicTopic: 9,
  cat: '凸轮',
  facets: { motion: ['旋转 → 直线'], purpose: ['行程调节'], scene: ['教学演示', '机床'] },
  title: '错相叠片调程凸轮',
  type: '旋转 → 直线',
  desc: '锁定三片凸轮的相位，让最高的一片决定挺板高度。',
  detail: '以圆偏心片示意可调轮廓，前后分层让不同的片依次接管平底挺板。',
  tryIt: ['沿轴向看相位，再从侧面看交接。', 'Compare the phases end-on, then inspect handover from the side.'],
  reading: [
    {
      label: 'Artobolevsky № 3141 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=25518023&mainNaviState=browsen.images.viewer',
    },
    {
      label: 'Artobolevsky № 3136 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=25513023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Phased lobe stack',
    summary: 'A stack of three discs shares a flat tappet.',
    detail: 'Eccentric discs approximate adjustable lobes. Whichever disc reaches highest controls the stroke.',
    keywords: '',
  },
  keywords: 'A3141 A3136 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('分片偏角', 18, 94, 1, 55, '°'), range('偏心量', 0.24, 0.46, 0.01, 0.36)],
  build(g, [a, b]) {
    panel(g, 4.51, 4.31)
    const head = crosshead(g, 1.87, 0.94, 1.13, 0.97)
    const cams = [-1, 0, 1].map((s, i) => {
      const o = group(g),
        shape = new T.Shape()
      shape.absarc(b, 0, 0.941, 0, TAU)
      hole(shape, 0, 0, 0.083)
      plate(o, [brass, teal, orange][i], shape, 0, 0, 0.17 + i * 0.312, 0.186, 0)
      disc(o, steel, b + 0.63, 0, 0.275 + i * 0.312, 0.047, 0.021)
      return o
    })
    pin(g, 0, 0, 0, 0.966, 0.071)
    box(head, steel, 0, 0.081, 0.558, 1.54, 0.145, 0.948)
    return measured(
      t => {
        cams.forEach((o, i) => (o.rotation.z = t + (i - 1) * a * deg))
        head.position.y = 0.941 + max(...cams.map(o => b * sin(o.rotation.z)))
      },
      '从动件高度',
      () => head.position.y,
      '',
      tag('后侧凸轮', cams[0], 0.78, 0, 0.27, -1),
      tag('前侧凸轮', cams[2], 0.78, 0, 0.89)
    )
  },
})
