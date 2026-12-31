import { model, range, group, sin, box, iron, steel, polygon, orange, teal, tag } from '../lib/solid.js'
import { panel } from '../lib/assemblies/exhibit.js'
import { crosshead, camSide, journalRoll } from '../lib/assemblies/follower-board.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  classic: 82,
  classicTopic: 9,
  cat: '凸轮',
  facets: { motion: ['直线 → 直线'], purpose: ['往复驱动'], scene: ['教学演示', '机床'] },
  title: '波形凸脊双滚子',
  type: '直线 → 直线',
  desc: '水平移动波形凸脊，上下滚子夹住两侧工作面。',
  detail: '从相距恒定的两条滚心曲线沿法线退去滚子半径，得到实际轮廓。滚子自转忽略斜率修正。',
  tryIt: ['改滚子半径，观察凸脊厚度随之改变。', 'Vary roller radius and inspect rib thickness.'],
  reading: [
    {
      label: 'Artobolevsky № 3025 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=26014023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Sinusoidal rib drive',
    summary: 'A sliding wave rib drives a pair of captive rollers.',
    detail:
      'Both flanks are normal offsets from roller paths at constant vertical separation. Roller spin neglects slope correction.',
    keywords: '',
  },
  keywords: 'A3025 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('波幅', 0.19, 0.39, 0.01, 0.31), range('滚子半径', 0.14, 0.22, 0.01, 0.18)],
  build(g, [a, b]) {
    panel(g, 5.5, 3.37)
    const slide = group(g),
      head = crosshead(g, 2.36, 0, 0.91, 1.24),
      fn = x => a * sin(x * 2)
    box(slide, iron, 0, 0, 0.104, 2.5, 1.81, 0.167)
    box(g, steel, 0, -1.008, 0.109, 4.95, 0.192, 0.218)
    polygon(
      slide,
      orange,
      [...camSide(x => fn(x) + 0.374, b + 0.007), ...camSide(x => fn(x) - 0.374, b + 0.007, -1)],
      0.31,
      0.215,
      [],
      0
    )
    box(head, teal, 0, 0, 0.787, 0.211, 1.02, 0.132)
    const rolls = [-1, 1].map(s => journalRoll(head, s * 0.374, 0.311, b, 0.221, 0.797))
    return measured(
      t => {
        slide.position.x = 0.768 * sin(t)
        head.position.y = fn(-slide.position.x)
        rolls.forEach((o, i) => (o.rotation.z = ((i ? 1 : -1) * slide.position.x) / b))
      },
      '从动件高度',
      () => head.position.y,
      '',
      tag('双面凸脊', slide, -0.62, -0.34, 0.397, -1),
      tag('从动滑架', head, 0.83, 0, 0.98)
    )
  },
})
