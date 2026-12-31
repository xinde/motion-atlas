import {
  model,
  range,
  pin,
  group,
  T,
  TAU,
  hole,
  plate,
  orange,
  ring,
  steel,
  box,
  teal,
  sin,
  sqrt,
  cos,
  tag,
} from '../lib/solid.js'
import { panel } from '../lib/assemblies/exhibit.js'
import { crosshead, journalRoll } from '../lib/assemblies/follower-board.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  classic: 89,
  classicTopic: 9,
  cat: '凸轮',
  facets: { motion: ['旋转 → 直线'], purpose: ['往复驱动'], scene: ['教学演示', '工业传动'] },
  title: '夹持式偏心轮脊',
  type: '旋转 → 直线',
  desc: '两滚子分居环形轮脊内外，把偏心转动变成往复移动。',
  detail: '滚子按外侧相切定位，内侧预留微小游隙。假定滑架有向下预压。',
  tryIt: ['观察两滚子在偏心最大处的间隙。', 'Watch the clearance as offset increases.'],
  reading: [
    {
      label: 'Artobolevsky № 3005 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=25874023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Captured eccentric ridge',
    summary: 'Two rollers straddle an eccentric circular ridge.',
    detail: 'The outer roller locates the preloaded slide. A small clearance remains at the inner face.',
    keywords: '',
  },
  keywords: 'A3005 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('偏心距', 0.13, 0.23, 0.01, 0.19), range('轮脊半径', 1.03, 1.25, 0.01, 1.13)],
  build(g, [a, b]) {
    panel(g, 4.67, 4.61)
    pin(g, 0, 0, 0, 0.195, 0.064, 0)
    const disk = group(g),
      s = new T.Shape()
    s.absarc(a, 0, b + 0.102, 0, TAU)
    hole(s, 0, 0, 0.077)
    plate(disk, orange, s, 0, 0, 0.135, 0.129, 0)
    ring(disk, steel, a, 0, 0.332, b + 0.076, b - 0.076, 0.245, 0.005)
    const head = crosshead(g, 1.89, b, 0.91, 0.724)
    box(head, teal, 0, 0, 0.852, 0.167, 0.739, 0.133)
    for (const i of [-1, 1]) journalRoll(head, i * 0.237, 0.33, 0.148, 0.232, 0.859)
    return measured(
      t => {
        disk.rotation.z = t
        head.position.y = a * sin(t) + sqrt((b + 0.231) ** 2 - (a * cos(t)) ** 2) - 0.237
      },
      '从动件高度',
      () => head.position.y,
      '',
      tag('圆形轮脊', disk, -0.65, 0, 0.445, -1),
      tag('夹持滚子', head, 0, 0.236, 0.88)
    )
  },
})
